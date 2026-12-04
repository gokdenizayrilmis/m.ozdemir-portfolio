namespace Clinic.Infrastructure.Settings;

public class JwtSettings
{
    public const string SectionName = "JwtSettings";

    public string SecretKey { get; set; } = string.Empty;
    public string Issuer { get; set; } = string.Empty;
    public string Audience { get; set; } = string.Empty;
    public int ExpiryMinutes { get; set; } = 15;
    public int RefreshTokenExpiryHours { get; set; } = 8;
}

public class NextJsSettings
{
    public const string SectionName = "NextJsSettings";

    public string BaseUrl { get; set; } = string.Empty;
    public string RevalidationSecret { get; set; } = string.Empty;
}

public class StorageSettings
{
    public const string SectionName = "StorageSettings";
    public const string DefaultFolderName = "uploads";

    /// <summary>
    /// Absolute directory for uploaded media (e.g. the Render persistent disk mount path).
    /// Empty means "&lt;content root&gt;/wwwroot/uploads", which is /app/wwwroot/uploads in the container.
    /// Files are always served under the /uploads URL prefix.
    /// </summary>
    public string UploadsPath { get; set; } = string.Empty;

    public static string ResolveUploadsRoot(string? configuredPath, string? webRootPath, string contentRootPath)
    {
        if (!string.IsNullOrWhiteSpace(configuredPath))
        {
            return Path.GetFullPath(configuredPath.Trim());
        }

        var webRoot = string.IsNullOrWhiteSpace(webRootPath)
            ? Path.Combine(contentRootPath, "wwwroot")
            : webRootPath;

        return Path.GetFullPath(Path.Combine(webRoot, DefaultFolderName));
    }
}
