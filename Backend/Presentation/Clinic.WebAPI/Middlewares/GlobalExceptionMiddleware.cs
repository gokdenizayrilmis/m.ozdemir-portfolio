using System.Net;
using System.Text.Json;
using Clinic.Application.Common.Models;
using FluentValidation;
using MongoDB.Driver;

namespace Clinic.WebAPI.Middlewares;

public class GlobalExceptionMiddleware
{
    private static readonly JsonSerializerOptions JsonOptions = new()
    {
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase
    };

    private readonly RequestDelegate _next;
    private readonly ILogger<GlobalExceptionMiddleware> _logger;

    public GlobalExceptionMiddleware(RequestDelegate next, ILogger<GlobalExceptionMiddleware> logger)
    {
        _next = next;
        _logger = logger;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await _next(context);
        }
        catch (OperationCanceledException) when (context.RequestAborted.IsCancellationRequested)
        {
            _logger.LogDebug("İstek istemci tarafından iptal edildi: {Path}", context.Request.Path);
            if (!context.Response.HasStarted)
            {
                context.Response.StatusCode = 499;
            }
        }
        catch (ValidationException validationEx)
        {
            var errors = validationEx.Errors
                .Select(e => e.ErrorMessage)
                .Distinct()
                .ToList();

            // The admin panel shows only `message`, so it carries the rule messages themselves.
            var message = errors.Count > 0 ? string.Join(" ", errors) : "Doğrulama hatası oluştu.";
            await WriteErrorResponseAsync(
                context,
                HttpStatusCode.BadRequest,
                Result.Failure(message, errors));
        }
        catch (UnauthorizedAccessException ex)
        {
            // .NET throws this for file-system permission errors ("Access to the path '/app/...' is
            // denied"), so the message must never reach the client. On Render this usually means
            // the uploads disk is not writable by the app user (see Backend/docker-entrypoint.sh).
            _logger.LogError(ex, "Dosya sistemi erişim hatası: {Path}", context.Request.Path);
            await WriteErrorResponseAsync(
                context,
                HttpStatusCode.InternalServerError,
                Result.Failure("Sunucu tarafında dosya erişim hatası oluştu."));
        }
        catch (MongoWriteException ex) when (ex.WriteError?.Category == ServerErrorCategory.DuplicateKey)
        {
            _logger.LogWarning(ex, "Benzersiz alan çakışması: {Path}", context.Request.Path);
            await WriteErrorResponseAsync(
                context,
                HttpStatusCode.Conflict,
                Result.Failure("Bu kayıt zaten mevcut (URL slug veya e-posta başka bir kayıtta kullanılıyor)."));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "İşlenmeyen bir sunucu hatası oluştu: {Path}", context.Request.Path);
            await WriteErrorResponseAsync(
                context,
                HttpStatusCode.InternalServerError,
                Result.Failure("Sunucu tarafında beklenmeyen bir hata oluştu."));
        }
    }

    private static async Task WriteErrorResponseAsync(HttpContext context, HttpStatusCode statusCode, Result result)
    {
        if (context.Response.HasStarted)
        {
            return;
        }

        context.Response.ContentType = "application/json";
        context.Response.StatusCode = (int)statusCode;

        var json = JsonSerializer.Serialize(result, JsonOptions);
        await context.Response.WriteAsync(json);
    }
}
