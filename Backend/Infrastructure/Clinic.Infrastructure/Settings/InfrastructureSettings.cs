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
