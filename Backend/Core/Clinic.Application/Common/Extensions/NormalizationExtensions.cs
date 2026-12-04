using System.Text.RegularExpressions;
using AngleSharp.Css.Dom;
using AngleSharp.Dom;
using Ganss.Xss;

namespace Clinic.Application.Common.Extensions;

public static class NormalizationExtensions
{
    private static readonly TimeSpan TurkeyUtcOffset = TimeSpan.FromHours(3);

    /// <summary>Lowercase ASCII words joined by single hyphens, e.g. "akne-tedavisi".</summary>
    public static readonly Regex SlugFormatRegex = new(
        "^[a-z0-9]+(?:-[a-z0-9]+)*$",
        RegexOptions.CultureInvariant | RegexOptions.Compiled);

    public const int MaxSlugLength = 150;

    // Allowlist sanitizer for CMS rich text. Anything not listed here (script, iframe, svg,
    // style attributes, event handlers, javascript:/data: URLs, class names...) is removed.
    private static readonly HtmlSanitizerOptions MedicalHtmlOptions = new()
    {
        AllowedTags = new HashSet<string>(StringComparer.OrdinalIgnoreCase)
        {
            "h2", "h3", "h4", "p", "br", "hr", "blockquote",
            "ul", "ol", "li",
            "strong", "b", "em", "i", "u", "s", "sub", "sup", "small", "mark", "span",
            "a",
            "img", "figure", "figcaption",
            "table", "thead", "tbody", "tfoot", "tr", "th", "td", "caption"
        },
        AllowedAttributes = new HashSet<string>(StringComparer.OrdinalIgnoreCase)
        {
            "href", "target", "rel", "title",
            "src", "alt", "width", "height", "loading",
            "colspan", "rowspan", "scope"
        },
        AllowedSchemes = new HashSet<string>(StringComparer.OrdinalIgnoreCase)
        {
            "http", "https", "mailto", "tel"
        },
        UriAttributes = new HashSet<string>(StringComparer.OrdinalIgnoreCase)
        {
            "href", "src"
        },
        AllowedCssProperties = new HashSet<string>(StringComparer.OrdinalIgnoreCase),
        AllowedAtRules = new HashSet<CssRuleType>(),
        AllowedClasses = new HashSet<string>(StringComparer.OrdinalIgnoreCase)
    };

    private static readonly HashSet<string> DropWithContentTags = new(StringComparer.OrdinalIgnoreCase)
    {
        "script", "style", "noscript", "template", "iframe", "object", "embed",
        "svg", "math", "textarea", "select", "option", "title", "head"
    };

    public static string ToNormalizedSlug(this string? value) =>
        string.IsNullOrWhiteSpace(value) ? string.Empty : value.Trim().ToLowerInvariant();

    public static bool IsValidSlug(this string? value)
    {
        var normalized = value.ToNormalizedSlug();
        return normalized.Length is > 0 and <= MaxSlugLength && SlugFormatRegex.IsMatch(normalized);
    }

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

        // A new instance per call: the options object is shared, the sanitizer's event state is not.
        var sanitizer = new HtmlSanitizer(MedicalHtmlOptions)
        {
            // Wrappers such as <div>/<section> are unwrapped so their text survives...
            KeepChildNodes = true
        };
        sanitizer.RemovingTag += (_, e) =>
        {
            // ...but executable/embedded elements are dropped together with their content.
            if (DropWithContentTags.Contains(e.Tag.LocalName))
            {
                e.Tag.TextContent = string.Empty;
            }
        };
        sanitizer.PostProcessNode += (_, e) =>
        {
            if (e.Node is not IElement element)
                return;

            if (element.LocalName == "a" && element.HasAttribute("target"))
            {
                // Only new-tab links are allowed, and they must not get window.opener access.
                element.SetAttribute("target", "_blank");
                element.SetAttribute("rel", "noopener noreferrer");
            }
            else if (element.LocalName == "a")
            {
                element.RemoveAttribute("rel");
            }
        };

        return sanitizer.Sanitize(html).Trim();
    }

    public static DateTime ToTurkeyTime(this DateTime utcDateTime) =>
        utcDateTime.Add(TurkeyUtcOffset);

    public static DateTime TurkeyNowUtcOffset() =>
        DateTime.UtcNow.Add(TurkeyUtcOffset);
}
