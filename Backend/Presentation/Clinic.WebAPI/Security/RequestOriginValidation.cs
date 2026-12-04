using Clinic.Application.Common.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;

namespace Clinic.WebAPI.Security;

/// <summary>The frontend origins allowed by CORS; also used to validate cookie-authenticated requests.</summary>
public sealed class AllowedOrigins
{
    private readonly HashSet<string> _origins;

    public AllowedOrigins(IEnumerable<string> origins)
    {
        _origins = new HashSet<string>(
            origins.Select(o => o.Trim().TrimEnd('/')),
            StringComparer.OrdinalIgnoreCase);
    }

    public bool Contains(string origin) => _origins.Contains(origin.Trim().TrimEnd('/'));
}

/// <summary>
/// CSRF guard for endpoints that act on the refresh-token cookie (login, refresh, logout).
/// Browsers always send an Origin header on cross-origin and on POST requests, so:
/// <list type="bullet">
/// <item>Origin present: it must be one of the configured frontend origins.</item>
/// <item>Origin absent but Sec-Fetch-Site says cross-site: rejected.</item>
/// <item>Neither present: a non-browser client (curl, health tooling) that cannot carry a victim's cookie; allowed.</item>
/// </list>
/// </summary>
[AttributeUsage(AttributeTargets.Method | AttributeTargets.Class)]
public sealed class ValidateRequestOriginAttribute : Attribute, IAsyncActionFilter
{
    public async Task OnActionExecutionAsync(ActionExecutingContext context, ActionExecutionDelegate next)
    {
        var request = context.HttpContext.Request;
        var origin = request.Headers.Origin.ToString();

        bool allowed;
        if (!string.IsNullOrWhiteSpace(origin))
        {
            var allowedOrigins = context.HttpContext.RequestServices.GetRequiredService<AllowedOrigins>();
            allowed = allowedOrigins.Contains(origin);
        }
        else
        {
            var fetchSite = request.Headers["Sec-Fetch-Site"].ToString();
            allowed = !string.Equals(fetchSite, "cross-site", StringComparison.OrdinalIgnoreCase);
        }

        if (!allowed)
        {
            var logger = context.HttpContext.RequestServices
                .GetRequiredService<ILogger<ValidateRequestOriginAttribute>>();
            logger.LogWarning(
                "Auth isteği reddedildi: izin verilmeyen Origin '{Origin}' ({Path})",
                origin, request.Path);

            context.Result = new ObjectResult(Result.Failure("Bu istek kaynağına izin verilmiyor."))
            {
                StatusCode = StatusCodes.Status403Forbidden
            };
            return;
        }

        await next();
    }
}

public class AuthCookieSettings
{
    public const string SectionName = "AuthCookieSettings";

    /// <summary>
    /// "Lax" (default) when the API runs on a subdomain of the site, e.g. api.drmustafaozdemir.com
    /// with the site on drmustafaozdemir.com: same-site, so Safari/Chrome treat the cookie as
    /// first-party. Use "None" only if the API stays on a different site (e.g. *.onrender.com).
    /// </summary>
    public string SameSite { get; set; } = "Lax";

    public SameSiteMode ResolveSameSiteMode() =>
        SameSite?.Trim().ToLowerInvariant() switch
        {
            "none" => SameSiteMode.None,
            "strict" => SameSiteMode.Strict,
            _ => SameSiteMode.Lax
        };
}
