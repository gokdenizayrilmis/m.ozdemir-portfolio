using Clinic.Domain.Common;
using Clinic.Domain.Constants;

namespace Clinic.Domain.Entities;

public class Lead : BaseEntity
{
    public string FullName { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;
    public string? Email { get; set; }
    public string Subject { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
    public string SourcePageSlug { get; set; } = string.Empty;
    public string ConversionType { get; set; } = LeadConversionTypes.WhatsAppClick; // WhatsAppClick, PhoneClick
    public string? UtmSource { get; set; }
    public string? UtmMedium { get; set; }
    public string? UtmCampaign { get; set; }
    /// <summary>Google Ads click identifiers captured on the landing URL (for offline conversion import).</summary>
    public string? Gclid { get; set; }
    public string? Gbraid { get; set; }
    public string? Wbraid { get; set; }
    /// <summary>External referrer of the visit's landing page (origin + path, no query).</summary>
    public string? Referrer { get; set; }
    public bool IsRead { get; set; } = false;
}

