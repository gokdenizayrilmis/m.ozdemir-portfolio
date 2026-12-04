namespace Clinic.Domain.Constants;

public static class AppRoles
{
    public const string Admin = "Admin";
    public const string SuperAdmin = "SuperAdmin";
}

public static class LeadConversionTypes
{
    public const string WhatsAppClick = "WhatsAppClick";
    public const string PhoneClick = "PhoneClick";
}

public static class MongoCollectionNames
{
    public const string Categories = "categories";
    public const string Treatments = "treatments";
    public const string BlogPosts = "blog_posts";
    public const string SiteSettings = "site_settings";
    public const string Leads = "leads";
    public const string AdminUsers = "admin_users";
    public const string RefreshTokens = "refresh_tokens";
}

public static class RateLimitPolicies
{
    public const string AuthLogin = "auth-login";
    public const string AuthRefresh = "auth-refresh";
    public const string AuthSensitive = "auth-sensitive";
    public const string LeadsTrack = "leads-track";
    public const string PublicRead = "public-read";
    public const string AdminRead = "admin-read";
    public const string AdminWrite = "admin-write";
    public const string AdminMediaUpload = "admin-media-upload";
    public const string AdminHeavy = "admin-heavy";
}

public static class AuthConstants
{
    public const string RefreshTokenCookieName = "refresh_token";
    public const string RefreshTokenCookiePath = "/api/auth";
}

public static class ReservedSlugs
{
    private static readonly HashSet<string> Values = new(StringComparer.OrdinalIgnoreCase)
    {
        "tr",
        "en",
        "ar",
        "admin",
        "api",
        "blog",
        "blogs",
        "kategori",
        "kvkk",
        "cerez-politikasi",
        "iletisim",
        "health",
        "login",
        "logout",
        "settings",
        "treatments",
        "categories",
        "leads",
        "media",
        "uploads",
        "robots.txt",
        "sitemap.xml",
        "favicon.ico",
        "icon.png",
        "apple-icon.png"
    };

    public static bool IsReserved(string? slug) =>
        !string.IsNullOrWhiteSpace(slug) && Values.Contains(slug.Trim().Trim('/'));
}
