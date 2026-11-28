using System.Text.RegularExpressions;

namespace Clinic.Application.Common.Extensions;

public static class NormalizationExtensions
{
    private static readonly TimeSpan TurkeyUtcOffset = TimeSpan.FromHours(3);

    private static readonly Regex DangerousBlockTagsRegex = new(
        @"<\s*(script|iframe|object|embed|form|style|meta|link)\b[^>]*>[\s\S]*?<\s*/\s*\1\s*>|<\s*(script|iframe|object|embed|form|style|meta|link)\b[^>]*/?\s*>",
        RegexOptions.IgnoreCase | RegexOptions.Compiled);

    private static readonly Regex InlineEventHandlersRegex = new(
        @"\s+on[a-z]+\s*=\s*(?:""[^""]*""|'[^']*'|[^\s>]+)",
        RegexOptions.IgnoreCase | RegexOptions.Compiled);

    private static readonly Regex DangerousProtocolsRegex = new(
        @"(href|src)\s*=\s*([""']?)\s*(?:javascript|vbscript|data\s*:\s*text/html)\s*:[^""'\s>]*\2",
        RegexOptions.IgnoreCase | RegexOptions.Compiled);

    public static string ToNormalizedSlug(this string? value) =>
        string.IsNullOrWhiteSpace(value) ? string.Empty : value.Trim().ToLowerInvariant();

    public static string ToNormalizedEmail(this string? value) =>
        string.IsNullOrWhiteSpace(value) ? string.Empty : value.Trim().ToLowerInvariant();

    public static string ToNormalizedMediaPath(this string? url)
    {
        if (string.IsNullOrWhiteSpace(url))
            return string.Empty;

        var trimmed = url.Trim();
        var uploadsIdx = trimmed.IndexOf("/uploads/", StringComparison.OrdinalIgnoreCase);
        if (uploadsIdx >= 0)
        {
            return trimmed.Substring(uploadsIdx);
        }

        return trimmed;
    }

    public static string SanitizeMedicalHtml(this string? html)
    {
        if (string.IsNullOrWhiteSpace(html))
            return string.Empty;

        var cleaned = DangerousBlockTagsRegex.Replace(html, string.Empty);
        cleaned = InlineEventHandlersRegex.Replace(cleaned, string.Empty);
        cleaned = DangerousProtocolsRegex.Replace(cleaned, "$1=\"#\"");
        return cleaned.Trim();
    }

    public static DateTime ToTurkeyTime(this DateTime utcDateTime) =>
        utcDateTime.Add(TurkeyUtcOffset);

    public static DateTime TurkeyNowUtcOffset() =>
        DateTime.UtcNow.Add(TurkeyUtcOffset);
}
