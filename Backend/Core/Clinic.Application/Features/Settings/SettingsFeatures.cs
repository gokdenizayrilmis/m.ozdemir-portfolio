using Clinic.Application.Common.Interfaces;
using Clinic.Application.Common.Models;
using Clinic.Domain.Entities;
using Clinic.Domain.ValueObjects;
using FluentValidation;
using MediatR;
using System.Text.RegularExpressions;

namespace Clinic.Application.Features.Settings;

// 1. GetSiteSettingsQuery
public record GetSiteSettingsQuery : IRequest<Result<SiteSettings>>;

public class GetSiteSettingsQueryHandler : IRequestHandler<GetSiteSettingsQuery, Result<SiteSettings>>
{
    private readonly ISiteSettingsRepository _repository;

    public GetSiteSettingsQueryHandler(ISiteSettingsRepository repository)
    {
        _repository = repository;
    }

    public async Task<Result<SiteSettings>> Handle(GetSiteSettingsQuery request, CancellationToken cancellationToken)
    {
        var settings = await _repository.GetSettingsAsync(cancellationToken);
        return Result<SiteSettings>.Success(settings);
    }
}

// 2. UpdateSiteSettingsCommand
public record UpdateSiteSettingsCommand(
    string ClinicName,
    string Address,
    List<string> PhoneNumbers,
    string WhatsAppNumber,
    string Email,
    string WorkingHours,
    string GoogleMapsEmbedUrl,
    SocialMediaLinks? SocialMedia,
    string? GoogleTagManagerId,
    string? GoogleAnalyticsId,
    string? LegalNotice,
    Dictionary<string, SiteSettingsTranslation>? Translations = null
) : IRequest<Result<SiteSettings>>;

public class UpdateSiteSettingsCommandValidator : AbstractValidator<UpdateSiteSettingsCommand>
{
    private static readonly Regex PhoneRegex = new(@"^[0-9+()\-\s]{7,30}$", RegexOptions.Compiled);
    private static readonly Regex GtmRegex = new("^GTM-[A-Z0-9]{4,15}$", RegexOptions.Compiled);
    private static readonly Regex Ga4Regex = new("^G-[A-Z0-9]{4,20}$", RegexOptions.Compiled);

    public UpdateSiteSettingsCommandValidator()
    {
        RuleFor(x => x.ClinicName)
            .NotEmpty().WithMessage("Klinik adı zorunludur.")
            .MaximumLength(200).WithMessage("Klinik adı en fazla 200 karakter olabilir.");
        RuleFor(x => x.Address).MaximumLength(500).WithMessage("Adres en fazla 500 karakter olabilir.");
        RuleFor(x => x.WorkingHours).MaximumLength(300).WithMessage("Çalışma saatleri en fazla 300 karakter olabilir.");
        RuleFor(x => x.LegalNotice).MaximumLength(3000).WithMessage("Yasal bilgilendirme metni en fazla 3000 karakter olabilir.");

        RuleFor(x => x.PhoneNumbers)
            .Must(list => list is null || list.Count <= 5).WithMessage("En fazla 5 telefon numarası girilebilir.");
        RuleForEach(x => x.PhoneNumbers)
            .Must(p => string.IsNullOrWhiteSpace(p) || PhoneRegex.IsMatch(p.Trim()))
            .WithMessage("Telefon numarası yalnızca rakam, boşluk, +, -, ( ) içerebilir (7-30 karakter).");

        RuleFor(x => x.WhatsAppNumber)
            .Must(p => string.IsNullOrWhiteSpace(p) || PhoneRegex.IsMatch(p.Trim()))
            .WithMessage("WhatsApp numarası yalnızca rakam, boşluk, +, -, ( ) içerebilir (örn. 905522656436).");

        RuleFor(x => x.Email)
            .EmailAddress().WithMessage("Geçerli bir e-posta adresi giriniz.")
            .When(x => !string.IsNullOrWhiteSpace(x.Email));

        RuleFor(x => x.GoogleMapsEmbedUrl)
            .Must(url => string.IsNullOrWhiteSpace(url) || SiteSettingsRules.IsAllowedMapsEmbedUrl(url))
            .WithMessage("Harita adresi Google Haritalar'ın 'Haritayı yerleştir' bağlantısı olmalıdır (https://www.google.com/maps/embed?pb=...).");

        RuleFor(x => x.GoogleTagManagerId)
            .Must(id => string.IsNullOrWhiteSpace(id) || GtmRegex.IsMatch(id.Trim().ToUpperInvariant()))
            .WithMessage("GTM ID formatı geçersiz (örn. GTM-ABC1234).");

        RuleFor(x => x.GoogleAnalyticsId)
            .Must(id => string.IsNullOrWhiteSpace(id) || Ga4Regex.IsMatch(id.Trim().ToUpperInvariant()))
            .WithMessage("GA4 Ölçüm ID formatı geçersiz (örn. G-ABC123XYZ).");

        RuleFor(x => x.SocialMedia)
            .Must(s => s is null || new[] { s.Instagram, s.Facebook, s.YouTube, s.LinkedIn, s.Twitter }
                .All(u => string.IsNullOrWhiteSpace(u) || SiteSettingsRules.IsHttpUrl(u)))
            .WithMessage("Sosyal medya bağlantıları http(s):// ile başlayan geçerli adresler olmalıdır.");

        RuleForEach(x => x.Translations)
            .Must(kv => kv.Value is null ||
                        ((kv.Value.ClinicName?.Length ?? 0) <= 200 &&
                         (kv.Value.WorkingHours?.Length ?? 0) <= 300 &&
                         (kv.Value.LegalNotice?.Length ?? 0) <= 3000))
            .WithMessage("Çeviri alanlarından biri izin verilen uzunluğu aşıyor.");
    }
}

public static class SiteSettingsRules
{
    private static readonly HashSet<string> GoogleMapsHosts = new(StringComparer.OrdinalIgnoreCase)
    {
        "www.google.com", "google.com", "maps.google.com", "www.google.com.tr", "google.com.tr"
    };

    /// <summary>The URL is rendered as an iframe src on every page, so only Google Maps embeds are allowed.</summary>
    public static bool IsAllowedMapsEmbedUrl(string? url)
    {
        if (!Uri.TryCreate(url?.Trim(), UriKind.Absolute, out var uri) ||
            uri.Scheme != Uri.UriSchemeHttps ||
            !GoogleMapsHosts.Contains(uri.Host))
        {
            return false;
        }

        return uri.AbsolutePath.StartsWith("/maps/embed", StringComparison.OrdinalIgnoreCase) ||
               (uri.AbsolutePath.StartsWith("/maps", StringComparison.OrdinalIgnoreCase) &&
                uri.Query.Contains("output=embed", StringComparison.OrdinalIgnoreCase));
    }

    public static bool IsHttpUrl(string? url) =>
        Uri.TryCreate(url?.Trim(), UriKind.Absolute, out var uri) &&
        (uri.Scheme == Uri.UriSchemeHttps || uri.Scheme == Uri.UriSchemeHttp);
}

public class UpdateSiteSettingsCommandHandler : IRequestHandler<UpdateSiteSettingsCommand, Result<SiteSettings>>
{
    private readonly ISiteSettingsRepository _repository;
    private readonly INextJsRevalidationService _revalidationService;

    public UpdateSiteSettingsCommandHandler(
        ISiteSettingsRepository repository,
        INextJsRevalidationService revalidationService)
    {
        _repository = repository;
        _revalidationService = revalidationService;
    }

    public async Task<Result<SiteSettings>> Handle(UpdateSiteSettingsCommand request, CancellationToken cancellationToken)
    {
        var current = await _repository.GetSettingsAsync(cancellationToken);

        // Null-safe: JSON clients may omit or null any field; the validator has already run.
        current.ClinicName = (request.ClinicName ?? string.Empty).Trim();
        current.Address = (request.Address ?? string.Empty).Trim();
        current.PhoneNumbers = (request.PhoneNumbers ?? new List<string>())
            .Where(p => !string.IsNullOrWhiteSpace(p))
            .Select(p => p.Trim())
            .ToList();
        current.WhatsAppNumber = (request.WhatsAppNumber ?? string.Empty).Trim();
        current.Email = (request.Email ?? string.Empty).Trim();
        current.WorkingHours = (request.WorkingHours ?? string.Empty).Trim();
        current.GoogleMapsEmbedUrl = (request.GoogleMapsEmbedUrl ?? string.Empty).Trim();
        current.SocialMedia = request.SocialMedia ?? current.SocialMedia;
        current.GoogleTagManagerId = NormalizeTagId(request.GoogleTagManagerId);
        current.GoogleAnalyticsId = NormalizeTagId(request.GoogleAnalyticsId);

        if (!string.IsNullOrWhiteSpace(request.LegalNotice))
        {
            current.LegalNotice = request.LegalNotice.Trim();
        }

        if (request.Translations is not null)
        {
            var normalized = new Dictionary<string, SiteSettingsTranslation>(StringComparer.OrdinalIgnoreCase);
            foreach (var (rawKey, val) in request.Translations)
            {
                if (val is null || string.IsNullOrWhiteSpace(rawKey)) continue;
                var key = rawKey.Trim().ToLowerInvariant();
                if (key != "en" && key != "ar") continue;

                var item = new SiteSettingsTranslation
                {
                    ClinicName = (val.ClinicName ?? string.Empty).Trim(),
                    WorkingHours = (val.WorkingHours ?? string.Empty).Trim(),
                    LegalNotice = (val.LegalNotice ?? string.Empty).Trim()
                };

                if (!string.IsNullOrWhiteSpace(item.ClinicName) ||
                    !string.IsNullOrWhiteSpace(item.WorkingHours) ||
                    !string.IsNullOrWhiteSpace(item.LegalNotice))
                {
                    normalized[key] = item;
                }
            }
            current.Translations = normalized;
        }

        current.UpdatedAt = DateTime.UtcNow;

        await _repository.UpdateSettingsAsync(current, cancellationToken);
        await _revalidationService.RevalidatePathsAsync(new[] { "/", "/blog", "/kvkk" }, cancellationToken);

        return Result<SiteSettings>.Success(current, "Klinik ayarları başarıyla güncellendi.");
    }

    private static string? NormalizeTagId(string? id) =>
        string.IsNullOrWhiteSpace(id) ? null : id.Trim().ToUpperInvariant();
}
