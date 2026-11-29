using Clinic.Application.Common.Interfaces;
using Clinic.Application.Common.Models;
using Clinic.Domain.Entities;
using Clinic.Domain.ValueObjects;
using MediatR;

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

        current.ClinicName = request.ClinicName.Trim();
        current.Address = request.Address.Trim();
        current.PhoneNumbers = request.PhoneNumbers;
        current.WhatsAppNumber = request.WhatsAppNumber.Trim();
        current.Email = request.Email.Trim();
        current.WorkingHours = request.WorkingHours.Trim();
        current.GoogleMapsEmbedUrl = request.GoogleMapsEmbedUrl.Trim();
        current.SocialMedia = request.SocialMedia ?? current.SocialMedia;
        current.GoogleTagManagerId = request.GoogleTagManagerId;
        current.GoogleAnalyticsId = request.GoogleAnalyticsId;

        if (!string.IsNullOrWhiteSpace(request.LegalNotice))
        {
            current.LegalNotice = request.LegalNotice.Trim();
        }

        if (request.Translations is not null)
        {
            var normalized = new Dictionary<string, SiteSettingsTranslation>(StringComparer.OrdinalIgnoreCase);
            foreach (var (rawKey, val) in request.Translations)
            {
                if (val is null) continue;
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
}
