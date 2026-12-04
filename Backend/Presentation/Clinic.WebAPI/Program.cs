using System.IO.Compression;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using System.Threading.RateLimiting;
using Clinic.Application;
using Clinic.Application.Common.Models;
using Clinic.Application.Features.AdminUsers;
using Clinic.Domain.Constants;
using Clinic.Infrastructure;
using Clinic.Infrastructure.Settings;
using Clinic.Persistence;
using Clinic.Persistence.Context;
using Clinic.WebAPI.Middlewares;
using Clinic.WebAPI.Security;
using FluentValidation;
using MediatR;
using Microsoft.AspNetCore.HttpOverrides;
using Microsoft.AspNetCore.ResponseCompression;
using Microsoft.Extensions.FileProviders;

const string NextJsCorsPolicy = "NextJsCorsPolicy";

// Local geliştirme için varsa .env dosyasını yükle (Render/OS ortam değişkenleri her zaman önceliklidir)
LoadDotEnvIfExists();

var builder = WebApplication.CreateBuilder(args);

// 1. Add Onion Architecture Layer Services
builder.Services.AddApplicationServices();
builder.Services.AddPersistenceServices(builder.Configuration);
builder.Services.AddInfrastructureServices(builder.Configuration);

// 2. Add Controllers, OpenAPI & Response Compression (Brotli + Gzip)
builder.Services.AddControllers();
builder.Services.AddOpenApi();

builder.Services.Configure<ForwardedHeadersOptions>(options =>
{
    // Render tek katmanlı reverse proxy arkasında çalıştığı için ForwardLimit = 1 kullanılır.
    options.ForwardedHeaders = ForwardedHeaders.XForwardedFor | ForwardedHeaders.XForwardedProto;
    options.ForwardLimit = 1;
    options.KnownIPNetworks.Clear();
    options.KnownProxies.Clear();
});

builder.Services.AddResponseCompression(options =>
{
    options.EnableForHttps = true;
    options.Providers.Add<BrotliCompressionProvider>();
    options.Providers.Add<GzipCompressionProvider>();
});

builder.Services.Configure<BrotliCompressionProviderOptions>(options =>
{
    options.Level = CompressionLevel.Fastest;
});

builder.Services.Configure<GzipCompressionProviderOptions>(options =>
{
    options.Level = CompressionLevel.Fastest;
});

// 3. Configure Tiered Rate Limiting (Global + Public + Auth + Admin)
var jsonErrorOptions = new JsonSerializerOptions
{
    PropertyNamingPolicy = JsonNamingPolicy.CamelCase
};

var internalSsrApiKey = builder.Configuration["RateLimitSettings:InternalSsrApiKey"];

builder.Services.AddRateLimiter(options =>
{
    options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
    options.OnRejected = async (context, cancellationToken) =>
    {
        if (context.Lease.TryGetMetadata(MetadataName.RetryAfter, out var retryAfter))
        {
            var retrySeconds = Math.Max(1, (int)Math.Ceiling(retryAfter.TotalSeconds));
            context.HttpContext.Response.Headers.RetryAfter = retrySeconds.ToString();
        }

        context.HttpContext.Response.ContentType = "application/json";
        var response = Result.Failure("Çok fazla istek gönderdiniz. Lütfen birkaç saniye bekleyip tekrar deneyin.");
        var json = JsonSerializer.Serialize(response, jsonErrorOptions);
        await context.HttpContext.Response.WriteAsync(json, cancellationToken);
    };

    // Global safety umbrella: 200 req/min per IP across the entire API (bypassed for verified Next.js SSR GET/HEAD reads)
    options.GlobalLimiter = PartitionedRateLimiter.Create<HttpContext, string>(httpContext =>
    {
        if (IsTrustedInternalSsrRead(httpContext, internalSsrApiKey))
        {
            return RateLimitPartition.GetNoLimiter("internal-ssr");
        }

        return RateLimitPartition.GetFixedWindowLimiter(
            partitionKey: GetClientIpKey(httpContext),
            factory: _ => new FixedWindowRateLimiterOptions
            {
                PermitLimit = 200,
                Window = TimeSpan.FromMinutes(1),
                QueueLimit = 0
            });
    });

    options.AddPolicy(RateLimitPolicies.AuthLogin, httpContext =>
        RateLimitPartition.GetFixedWindowLimiter(
            partitionKey: GetClientIpKey(httpContext),
            factory: _ => new FixedWindowRateLimiterOptions
            {
                PermitLimit = 5,
                Window = TimeSpan.FromMinutes(1),
                QueueLimit = 0
            }));

    options.AddPolicy(RateLimitPolicies.AuthRefresh, httpContext =>
        RateLimitPartition.GetFixedWindowLimiter(
            partitionKey: GetClientIpKey(httpContext),
            factory: _ => new FixedWindowRateLimiterOptions
            {
                PermitLimit = 15,
                Window = TimeSpan.FromMinutes(1),
                QueueLimit = 0
            }));

    options.AddPolicy(RateLimitPolicies.AuthSensitive, httpContext =>
        RateLimitPartition.GetFixedWindowLimiter(
            partitionKey: GetAdminOrIpKey(httpContext),
            factory: _ => new FixedWindowRateLimiterOptions
            {
                PermitLimit = 5,
                Window = TimeSpan.FromMinutes(5),
                QueueLimit = 0
            }));

    options.AddPolicy(RateLimitPolicies.LeadsTrack, httpContext =>
        RateLimitPartition.GetSlidingWindowLimiter(
            partitionKey: GetClientIpKey(httpContext),
            factory: _ => new SlidingWindowRateLimiterOptions
            {
                PermitLimit = 8,
                Window = TimeSpan.FromMinutes(1),
                SegmentsPerWindow = 4,
                QueueLimit = 0
            }));

    options.AddPolicy(RateLimitPolicies.PublicRead, httpContext =>
    {
        if (IsTrustedInternalSsrRead(httpContext, internalSsrApiKey))
        {
            return RateLimitPartition.GetNoLimiter("internal-ssr");
        }

        return RateLimitPartition.GetSlidingWindowLimiter(
            partitionKey: GetClientIpKey(httpContext),
            factory: _ => new SlidingWindowRateLimiterOptions
            {
                PermitLimit = 120,
                Window = TimeSpan.FromMinutes(1),
                SegmentsPerWindow = 4,
                QueueLimit = 0
            });
    });

    options.AddPolicy(RateLimitPolicies.AdminRead, httpContext =>
        RateLimitPartition.GetSlidingWindowLimiter(
            partitionKey: GetAdminOrIpKey(httpContext),
            factory: _ => new SlidingWindowRateLimiterOptions
            {
                PermitLimit = 60,
                Window = TimeSpan.FromMinutes(1),
                SegmentsPerWindow = 4,
                QueueLimit = 0
            }));

    options.AddPolicy(RateLimitPolicies.AdminWrite, httpContext =>
        RateLimitPartition.GetSlidingWindowLimiter(
            partitionKey: GetAdminOrIpKey(httpContext),
            factory: _ => new SlidingWindowRateLimiterOptions
            {
                PermitLimit = 25,
                Window = TimeSpan.FromMinutes(1),
                SegmentsPerWindow = 4,
                QueueLimit = 0
            }));

    options.AddPolicy(RateLimitPolicies.AdminMediaUpload, httpContext =>
        RateLimitPartition.GetSlidingWindowLimiter(
            partitionKey: GetAdminOrIpKey(httpContext),
            factory: _ => new SlidingWindowRateLimiterOptions
            {
                PermitLimit = 15,
                Window = TimeSpan.FromMinutes(1),
                SegmentsPerWindow = 4,
                QueueLimit = 0
            }));

    options.AddPolicy(RateLimitPolicies.AdminHeavy, httpContext =>
        RateLimitPartition.GetFixedWindowLimiter(
            partitionKey: GetAdminOrIpKey(httpContext),
            factory: _ => new FixedWindowRateLimiterOptions
            {
                PermitLimit = 10,
                Window = TimeSpan.FromMinutes(1),
                QueueLimit = 0
            }));
});

// 4. Configure CORS for Next.js Frontend (Specific origins required for AllowCredentials)
var configuredOriginsList = new List<string>();

var arrayOrigins = builder.Configuration
    .GetSection("CorsSettings:AllowedOrigins")
    .Get<string[]>();
if (arrayOrigins is { Length: > 0 })
{
    configuredOriginsList.AddRange(arrayOrigins);
}

// Also support comma-separated origins via env vars (e.g. CorsSettings__AllowedOrigins or CorsSettings__AllowedOriginsCsv)
var rawCsvOrigins = string.Join(",",
    new[]
    {
        builder.Configuration["CorsSettings:AllowedOrigins"],
        builder.Configuration["CorsSettings:AllowedOriginsCsv"]
    }.Where(s => !string.IsNullOrWhiteSpace(s)));

if (!string.IsNullOrWhiteSpace(rawCsvOrigins))
{
    configuredOriginsList.AddRange(
        rawCsvOrigins.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries));
}

var allowedOrigins = configuredOriginsList
    .Select(o => o.Trim().TrimEnd('/'))
    .Where(o => !string.IsNullOrWhiteSpace(o) && o != "*")
    .Distinct(StringComparer.OrdinalIgnoreCase)
    .ToArray();

if (allowedOrigins.Length == 0 && builder.Environment.IsDevelopment())
{
    allowedOrigins = new[] { "http://localhost:3000" };
}

if (allowedOrigins.Length == 0)
{
    // Without an origin the API would start but reject every browser request (admin panel,
    // lead tracking). Fail the deploy instead of shipping a silently broken API.
    throw new InvalidOperationException(
        "CORS origin listesi boş. Production ortamında CorsSettings__AllowedOriginsCsv tanımlanmalıdır " +
        "(örn. https://drmustafaozdemir.com,https://www.drmustafaozdemir.com).");
}

builder.Services.AddSingleton(new AllowedOrigins(allowedOrigins));
builder.Services.Configure<AuthCookieSettings>(builder.Configuration.GetSection(AuthCookieSettings.SectionName));

builder.Services.AddCors(options =>
{
    options.AddPolicy(NextJsCorsPolicy, policy =>
    {
        policy.WithOrigins(allowedOrigins)
              .AllowAnyHeader()
              .AllowAnyMethod()
              .AllowCredentials()
              .WithExposedHeaders("Retry-After");
    });
});

var app = builder.Build();

// Uploads live on the Render persistent disk in production (StorageSettings__UploadsPath,
// default /app/wwwroot/uploads). Make sure the directory exists and is writable before serving.
var uploadsPath = StorageSettings.ResolveUploadsRoot(
    builder.Configuration[$"{StorageSettings.SectionName}:UploadsPath"],
    app.Environment.WebRootPath,
    app.Environment.ContentRootPath);
Directory.CreateDirectory(uploadsPath);
EnsureUploadsDirectoryWritable(uploadsPath, app.Logger);

// 5. Ensure MongoDB Indexes at Startup (no automatic data seeding)
using (var scope = app.Services.CreateScope())
{
    try
    {
        var dbContext = scope.ServiceProvider.GetRequiredService<MongoDbContext>();
        await dbContext.EnsureIndexesAsync(app.Lifetime.ApplicationStopping);
    }
    catch (Exception ex)
    {
        var logger = scope.ServiceProvider.GetRequiredService<ILogger<Program>>();
        logger.LogWarning(ex, "MongoDB indeks kontrolü sırasında bağlantı kurulamadı.");
    }
}

// 5b. One-time production bootstrap (first admin + default categories) from env variables.
await RunInitialSetupIfConfiguredAsync(app);

// 6. Configure HTTP Request Pipeline
app.UseForwardedHeaders();
app.Use(async (context, next) =>
{
    // The API only returns JSON and images: never sniff, never frame, never leak the referrer.
    var headers = context.Response.Headers;
    headers.XContentTypeOptions = "nosniff";
    headers.XFrameOptions = "DENY";
    headers["Referrer-Policy"] = "no-referrer";
    await next();
});
app.UseMiddleware<GlobalExceptionMiddleware>();
app.UseResponseCompression();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

// Only the uploads directory is public. Uploaded files are served as inert data: no MIME
// sniffing, and a sandboxing CSP in case a file is opened directly as a document.
app.UseStaticFiles(new StaticFileOptions
{
    FileProvider = new PhysicalFileProvider(uploadsPath),
    RequestPath = "/uploads",
    OnPrepareResponse = ctx =>
    {
        var headers = ctx.Context.Response.Headers;
        headers.XContentTypeOptions = "nosniff";
        headers.ContentSecurityPolicy = "default-src 'none'; sandbox";
        headers.CacheControl = "public, max-age=2592000";
    }
});
app.UseCors(NextJsCorsPolicy);

app.UseAuthentication();
app.UseAuthorization();
app.UseRateLimiter();

// Lightweight health check endpoint for Render (exempt from auth and rate limiting)
app.MapGet("/health", () => Results.Ok(new { status = "healthy" }))
   .AllowAnonymous()
   .DisableRateLimiting();

app.MapControllers();

app.Run();

static string GetClientIpKey(HttpContext context) =>
    context.Connection.RemoteIpAddress?.ToString() ?? "unknown";

static string GetAdminOrIpKey(HttpContext context)
{
    var userId = context.User.FindFirstValue(ClaimTypes.NameIdentifier);
    return !string.IsNullOrWhiteSpace(userId)
        ? $"user:{userId}"
        : $"ip:{GetClientIpKey(context)}";
}

static bool IsTrustedInternalSsrRead(HttpContext context, string? configuredKey)
{
    if (string.IsNullOrWhiteSpace(configuredKey))
    {
        return false;
    }

    if (!HttpMethods.IsGet(context.Request.Method) && !HttpMethods.IsHead(context.Request.Method))
    {
        return false;
    }

    if (!context.Request.Headers.TryGetValue("X-Internal-Api-Key", out var providedValues))
    {
        return false;
    }

    var providedKey = providedValues.ToString();
    if (string.IsNullOrEmpty(providedKey))
    {
        return false;
    }

    var expectedBytes = Encoding.UTF8.GetBytes(configuredKey);
    var providedBytes = Encoding.UTF8.GetBytes(providedKey);

    return expectedBytes.Length == providedBytes.Length &&
           CryptographicOperations.FixedTimeEquals(expectedBytes, providedBytes);
}

static void EnsureUploadsDirectoryWritable(string uploadsPath, ILogger logger)
{
    var probe = Path.Combine(uploadsPath, $".write-test-{Guid.NewGuid():N}");
    try
    {
        File.WriteAllText(probe, "ok");
        File.Delete(probe);
        logger.LogInformation("Medya klasörü yazılabilir: {UploadsPath}", uploadsPath);
    }
    catch (Exception ex)
    {
        // Reads keep working, but every admin image upload would fail with a 500.
        logger.LogCritical(ex,
            "Medya klasörüne yazılamıyor: {UploadsPath}. Render diskinin mount yolu StorageSettings__UploadsPath ile aynı olmalı " +
            "ve container docker-entrypoint.sh ile başlatılmalıdır (disk sahipliğini uygulama kullanıcısına verir).",
            uploadsPath);
    }
}

static async Task RunInitialSetupIfConfiguredAsync(WebApplication app)
{
    var section = app.Configuration.GetSection("InitialSetup");
    var email = section["AdminEmail"];
    var password = section["AdminPassword"];
    if (string.IsNullOrWhiteSpace(email) || string.IsNullOrWhiteSpace(password))
    {
        return;
    }

    var fullName = section["AdminFullName"];
    using var scope = app.Services.CreateScope();
    var logger = scope.ServiceProvider.GetRequiredService<ILogger<Program>>();
    try
    {
        var mediator = scope.ServiceProvider.GetRequiredService<IMediator>();
        var result = await mediator.Send(new EnsureInitialSetupCommand(
            string.IsNullOrWhiteSpace(fullName) ? "Klinik Yöneticisi" : fullName,
            email,
            password));

        logger.LogWarning(
            "İlk kurulum: {Summary} Güvenlik için InitialSetup__AdminPassword ortam değişkenini şimdi silin.",
            result.Message);
    }
    catch (ValidationException ex)
    {
        logger.LogCritical("İlk kurulum yapılmadı, InitialSetup değerleri geçersiz: {Errors}",
            string.Join(" ", ex.Errors.Select(e => e.ErrorMessage)));
    }
    catch (Exception ex)
    {
        logger.LogCritical(ex, "İlk kurulum sırasında hata oluştu (MongoDB bağlantısını kontrol edin).");
    }
}

static void LoadDotEnvIfExists()
{
    var dir = new DirectoryInfo(Directory.GetCurrentDirectory());
    string? envFilePath = null;

    // Çalışma dizininden yukarı doğru en fazla 3 seviye bakarak .env dosyasını bul (Clinic.WebAPI -> Presentation -> Backend)
    for (var depth = 0; depth < 4 && dir is not null; depth++)
    {
        var candidate = Path.Combine(dir.FullName, ".env");
        if (File.Exists(candidate))
        {
            envFilePath = candidate;
            break;
        }
        dir = dir.Parent;
    }

    if (envFilePath is null)
    {
        return;
    }

    foreach (var rawLine in File.ReadAllLines(envFilePath))
    {
        var line = rawLine.Trim();
        if (string.IsNullOrEmpty(line) || line.StartsWith('#'))
        {
            continue;
        }

        var separatorIndex = line.IndexOf('=');
        if (separatorIndex <= 0)
        {
            continue;
        }

        var key = line[..separatorIndex].Trim();
        var value = line[(separatorIndex + 1)..].Trim();

        if (value.Length >= 2 &&
            ((value.StartsWith('"') && value.EndsWith('"')) ||
             (value.StartsWith('\'') && value.EndsWith('\''))))
        {
            value = value[1..^1];
        }

        // Gerçek sistem / Render ortam değişkenlerini asla ezme
        if (string.IsNullOrEmpty(Environment.GetEnvironmentVariable(key)))
        {
            Environment.SetEnvironmentVariable(key, value);
        }
    }
}
