namespace Clinic.Domain.ValueObjects;

public class TreatmentTranslation
{
    public string Title { get; set; } = string.Empty;
    public string Summary { get; set; } = string.Empty;
    public string HtmlContent { get; set; } = string.Empty;
    public List<FaqItem> Faqs { get; set; } = new();
    public SeoMetadata Seo { get; set; } = new();
}

public class CategoryTranslation
{
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public SeoMetadata Seo { get; set; } = new();
}

public class BlogPostTranslation
{
    public string Title { get; set; } = string.Empty;
    public string Summary { get; set; } = string.Empty;
    public string HtmlContent { get; set; } = string.Empty;
    public List<string> Tags { get; set; } = new();
    public SeoMetadata Seo { get; set; } = new() { SchemaType = "MedicalScholarlyArticle" };
}

public class SiteSettingsTranslation
{
    public string ClinicName { get; set; } = string.Empty;
    public string WorkingHours { get; set; } = string.Empty;
    public string LegalNotice { get; set; } = string.Empty;
}
