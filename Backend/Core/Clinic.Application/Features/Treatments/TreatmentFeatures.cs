using Clinic.Application.Common.Extensions;
using Clinic.Application.Common.Interfaces;
using Clinic.Application.Common.Models;
using Clinic.Domain.Constants;
using Clinic.Domain.Entities;
using Clinic.Domain.ValueObjects;
using FluentValidation;
using MediatR;

namespace Clinic.Application.Features.Treatments;

internal static class TreatmentOrderHelper
{
    public static async Task<int> ReorderAllTreatmentsAsync(
        ITreatmentRepository repository,
        Treatment? currentTreatment,
        int requestedOrder,
        CancellationToken cancellationToken)
    {
        var allTreatments = await repository.GetAllAsync(null, onlyPublished: false, cancellationToken);
        var others = (currentTreatment is null
            ? allTreatments
            : allTreatments.Where(t => t.Id != currentTreatment.Id))
            .OrderBy(t => t.DisplayOrder > 0 ? t.DisplayOrder : int.MaxValue)
            .ThenBy(t => t.Title, StringComparer.OrdinalIgnoreCase)
            .ToList();

        var maxOrder = currentTreatment is null ? others.Count : others.Count + 1;
        var effectiveRequested = requestedOrder > 0 ? requestedOrder : maxOrder;
        var clampedOrder = currentTreatment is null
            ? 0
            : Math.Clamp(effectiveRequested, 1, Math.Max(1, maxOrder));

        var ordered = new List<Treatment>(others);
        if (currentTreatment is not null)
        {
            ordered.Insert(clampedOrder - 1, currentTreatment);
        }

        for (var i = 0; i < ordered.Count; i++)
        {
            var expectedOrder = i + 1;
            var item = ordered[i];
            if (currentTreatment is not null && item.Id == currentTreatment.Id)
            {
                item.DisplayOrder = expectedOrder;
                continue;
            }

            if (item.DisplayOrder != expectedOrder)
            {
                item.DisplayOrder = expectedOrder;
                await repository.UpdateAsync(item, cancellationToken);
            }
        }

        return clampedOrder;
    }
}

// 1. GetAllTreatmentsQuery
public record GetAllTreatmentsQuery(string? CategorySlug = null, bool OnlyPublished = true)
    : IRequest<Result<List<Treatment>>>;

public class GetAllTreatmentsQueryHandler : IRequestHandler<GetAllTreatmentsQuery, Result<List<Treatment>>>
{
    private readonly ITreatmentRepository _repository;

    public GetAllTreatmentsQueryHandler(ITreatmentRepository repository)
    {
        _repository = repository;
    }

    public async Task<Result<List<Treatment>>> Handle(GetAllTreatmentsQuery request, CancellationToken cancellationToken)
    {
        var treatments = await _repository.GetAllAsync(request.CategorySlug, request.OnlyPublished, cancellationToken);
        return Result<List<Treatment>>.Success(treatments);
    }
}

// 2. GetTreatmentBySlugQuery
public record GetTreatmentBySlugQuery(string Slug, bool IncludeUnpublished = false)
    : IRequest<Result<Treatment>>;

public class GetTreatmentBySlugQueryHandler : IRequestHandler<GetTreatmentBySlugQuery, Result<Treatment>>
{
    private readonly ITreatmentRepository _repository;

    public GetTreatmentBySlugQueryHandler(ITreatmentRepository repository)
    {
        _repository = repository;
    }

    public async Task<Result<Treatment>> Handle(GetTreatmentBySlugQuery request, CancellationToken cancellationToken)
    {
        var treatment = await _repository.GetBySlugAsync(request.Slug, cancellationToken);
        if (treatment is null || (!request.IncludeUnpublished && !treatment.IsPublished))
        {
            return Result<Treatment>.Failure($"'{request.Slug}' adresine sahip tedavi sayfası bulunamadı.");
        }

        return Result<Treatment>.Success(treatment);
    }
}

// 3. CreateTreatmentCommand
public record CreateTreatmentCommand(
    string Title,
    string Slug,
    string CategoryId,
    string CategorySlug,
    string Summary,
    string HtmlContent,
    string CoverImageUrl,
    int DisplayOrder,
    bool IsPublished,
    List<FaqItem>? Faqs,
    SeoMetadata? Seo,
    Dictionary<string, TreatmentTranslation>? Translations = null
) : IRequest<Result<Treatment>>;

public class CreateTreatmentCommandValidator : AbstractValidator<CreateTreatmentCommand>
{
    public CreateTreatmentCommandValidator()
    {
        RuleFor(x => x.Title).NotEmpty().WithMessage("Tedavi başlığı zorunludur.");
        RuleFor(x => x.Slug)
            .NotEmpty().WithMessage("URL Slug alanı zorunludur.")
            .Must(slug => slug.IsValidSlug()).WithMessage("URL slug yalnızca küçük harf (a-z), rakam ve tire içerebilir; boşluk, Türkçe karakter veya '/' kullanılamaz (örn. akne-tedavisi).")
            .Must(slug => !ReservedSlugs.IsReserved(slug))
            .WithMessage("Bu URL bağlantısı (slug) sistem sayfaları tarafından ayrılmıştır. Lütfen farklı bir URL giriniz.");
        RuleFor(x => x.CategorySlug).NotEmpty().WithMessage("Kategori bilgisi zorunludur.");
        RuleFor(x => x.Summary).NotEmpty().WithMessage("Özet açıklama zorunludur.");
        RuleFor(x => x.HtmlContent).NotEmpty().WithMessage("Tedavi içeriği zorunludur.");
    }
}

public class CreateTreatmentCommandHandler : IRequestHandler<CreateTreatmentCommand, Result<Treatment>>
{
    private readonly ITreatmentRepository _repository;
    private readonly ICategoryRepository _categoryRepository;
    private readonly INextJsRevalidationService _revalidationService;

    public CreateTreatmentCommandHandler(
        ITreatmentRepository repository,
        ICategoryRepository categoryRepository,
        INextJsRevalidationService revalidationService)
    {
        _repository = repository;
        _categoryRepository = categoryRepository;
        _revalidationService = revalidationService;
    }

    public async Task<Result<Treatment>> Handle(CreateTreatmentCommand request, CancellationToken cancellationToken)
    {
        var normalizedSlug = request.Slug.ToNormalizedSlug();
        if (await _repository.ExistsBySlugAsync(normalizedSlug, null, cancellationToken))
        {
            return Result<Treatment>.Failure($"'{normalizedSlug}' URL slug değeri zaten başka bir tedavide kullanılıyor.");
        }

        // The category is resolved on the server; the client's CategoryId is not trusted.
        var category = await _categoryRepository.GetBySlugAsync(request.CategorySlug, cancellationToken);
        if (category is null)
        {
            return Result<Treatment>.Failure($"'{request.CategorySlug}' kategorisi bulunamadı. Lütfen listeden geçerli bir kategori seçiniz.");
        }

        var treatment = new Treatment
        {
            Title = request.Title.Trim(),
            Slug = normalizedSlug,
            CategoryId = category.Id,
            CategorySlug = category.Slug,
            Summary = request.Summary.Trim(),
            HtmlContent = request.HtmlContent.SanitizeMedicalHtml(),
            CoverImageUrl = request.CoverImageUrl.ToNormalizedMediaPath(),
            DisplayOrder = request.DisplayOrder,
            IsPublished = request.IsPublished,
            Faqs = request.Faqs ?? new List<FaqItem>(),
            Seo = request.Seo ?? new SeoMetadata
            {
                MetaTitle = $"{request.Title.Trim()} | Prof. Dr. Mustafa Özdemir",
                MetaDescription = request.Summary.Trim()
            },
            Translations = TreatmentTranslationHelper.NormalizeTranslations(request.Translations)
        };

        await _repository.CreateAsync(treatment, cancellationToken);
        treatment.DisplayOrder = await TreatmentOrderHelper.ReorderAllTreatmentsAsync(
            _repository,
            treatment,
            request.DisplayOrder,
            cancellationToken);
        await _repository.UpdateAsync(treatment, cancellationToken);

        await _revalidationService.RevalidatePathsAsync(new[] { "/", $"/{treatment.Slug}", $"/kategori/{treatment.CategorySlug}" }, cancellationToken);

        return Result<Treatment>.Success(treatment, "Tedavi sayfası başarıyla oluşturuldu.");
    }
}

// 4. UpdateTreatmentCommand
public record UpdateTreatmentCommand(
    string Id,
    string Title,
    string Slug,
    string CategoryId,
    string CategorySlug,
    string Summary,
    string HtmlContent,
    string CoverImageUrl,
    int DisplayOrder,
    bool IsPublished,
    List<FaqItem>? Faqs,
    SeoMetadata? Seo,
    Dictionary<string, TreatmentTranslation>? Translations = null
) : IRequest<Result<Treatment>>;

public class UpdateTreatmentCommandValidator : AbstractValidator<UpdateTreatmentCommand>
{
    public UpdateTreatmentCommandValidator()
    {
        RuleFor(x => x.Id).NotEmpty().WithMessage("Tedavi ID zorunludur.");
        RuleFor(x => x.Title).NotEmpty().WithMessage("Tedavi başlığı zorunludur.");
        RuleFor(x => x.Slug)
            .NotEmpty().WithMessage("URL Slug alanı zorunludur.")
            .Must(slug => slug.IsValidSlug()).WithMessage("URL slug yalnızca küçük harf (a-z), rakam ve tire içerebilir; boşluk, Türkçe karakter veya '/' kullanılamaz (örn. akne-tedavisi).")
            .Must(slug => !ReservedSlugs.IsReserved(slug))
            .WithMessage("Bu URL bağlantısı (slug) sistem sayfaları tarafından ayrılmıştır. Lütfen farklı bir URL giriniz.");
        RuleFor(x => x.CategorySlug).NotEmpty().WithMessage("Kategori bilgisi zorunludur.");
        RuleFor(x => x.Summary).NotEmpty().WithMessage("Özet açıklama zorunludur.");
        RuleFor(x => x.HtmlContent).NotEmpty().WithMessage("Tedavi içeriği zorunludur.");
    }
}

public class UpdateTreatmentCommandHandler : IRequestHandler<UpdateTreatmentCommand, Result<Treatment>>
{
    private readonly ITreatmentRepository _repository;
    private readonly ICategoryRepository _categoryRepository;
    private readonly INextJsRevalidationService _revalidationService;

    public UpdateTreatmentCommandHandler(
        ITreatmentRepository repository,
        ICategoryRepository categoryRepository,
        INextJsRevalidationService revalidationService)
    {
        _repository = repository;
        _categoryRepository = categoryRepository;
        _revalidationService = revalidationService;
    }

    public async Task<Result<Treatment>> Handle(UpdateTreatmentCommand request, CancellationToken cancellationToken)
    {
        var existing = await _repository.GetByIdAsync(request.Id, cancellationToken);
        if (existing is null)
        {
            return Result<Treatment>.Failure("Güncellenecek tedavi kaydı bulunamadı.");
        }

        var oldSlug = existing.Slug;
        var oldCategorySlug = existing.CategorySlug;
        var normalizedSlug = request.Slug.ToNormalizedSlug();
        if (await _repository.ExistsBySlugAsync(normalizedSlug, request.Id, cancellationToken))
        {
            return Result<Treatment>.Failure($"'{normalizedSlug}' URL slug değeri başka bir tedavide kullanılıyor.");
        }

        var category = await _categoryRepository.GetBySlugAsync(request.CategorySlug, cancellationToken);
        if (category is null)
        {
            return Result<Treatment>.Failure($"'{request.CategorySlug}' kategorisi bulunamadı. Lütfen listeden geçerli bir kategori seçiniz.");
        }

        var newCategoryId = category.Id;
        var newCategorySlug = category.Slug;
        var trimmedTitle = request.Title.Trim();
        var trimmedSummary = request.Summary.Trim();
        var sanitizedHtml = request.HtmlContent.SanitizeMedicalHtml();
        var normalizedCover = request.CoverImageUrl.ToNormalizedMediaPath();
        var newFaqs = request.Faqs ?? new List<FaqItem>();
        var normalizedTranslations = request.Translations is not null
            ? TreatmentTranslationHelper.NormalizeTranslations(request.Translations)
            : (existing.Translations ?? new Dictionary<string, TreatmentTranslation>());

        var hasContentChanged =
            !string.Equals(existing.Title, trimmedTitle, StringComparison.Ordinal) ||
            !string.Equals(existing.Slug, normalizedSlug, StringComparison.Ordinal) ||
            !string.Equals(existing.CategoryId, newCategoryId, StringComparison.Ordinal) ||
            !string.Equals(existing.CategorySlug, newCategorySlug, StringComparison.Ordinal) ||
            !string.Equals(existing.Summary, trimmedSummary, StringComparison.Ordinal) ||
            !string.Equals(existing.HtmlContent, sanitizedHtml, StringComparison.Ordinal) ||
            !string.Equals(existing.CoverImageUrl, normalizedCover, StringComparison.Ordinal) ||
            AreFaqsChanged(existing.Faqs, newFaqs) ||
            TreatmentTranslationHelper.AreTranslationsChanged(existing.Translations, normalizedTranslations);

        existing.Title = trimmedTitle;
        existing.Slug = normalizedSlug;
        existing.CategoryId = newCategoryId;
        existing.CategorySlug = newCategorySlug;
        existing.Summary = trimmedSummary;
        existing.HtmlContent = sanitizedHtml;
        existing.CoverImageUrl = normalizedCover;
        existing.IsPublished = request.IsPublished;
        existing.Faqs = newFaqs;
        existing.Seo = request.Seo ?? existing.Seo;
        existing.Translations = normalizedTranslations;

        if (hasContentChanged)
        {
            existing.UpdatedAt = DateTime.UtcNow;
        }

        existing.DisplayOrder = await TreatmentOrderHelper.ReorderAllTreatmentsAsync(
            _repository,
            existing,
            request.DisplayOrder,
            cancellationToken);

        await _repository.UpdateAsync(existing, cancellationToken);

        await _revalidationService.RevalidatePathsAsync(
            new[] { "/", $"/{oldSlug}", $"/{existing.Slug}", $"/kategori/{oldCategorySlug}", $"/kategori/{existing.CategorySlug}" },
            cancellationToken);

        return Result<Treatment>.Success(existing, "Tedavi sayfası başarıyla güncellendi.");
    }

    private static bool AreFaqsChanged(List<FaqItem>? existingFaqs, List<FaqItem> newFaqs)
    {
        var current = existingFaqs ?? new List<FaqItem>();
        if (current.Count != newFaqs.Count)
        {
            return true;
        }

        for (var i = 0; i < current.Count; i++)
        {
            if (!string.Equals(current[i].Question?.Trim(), newFaqs[i].Question?.Trim(), StringComparison.Ordinal) ||
                !string.Equals(current[i].Answer?.Trim(), newFaqs[i].Answer?.Trim(), StringComparison.Ordinal))
            {
                return true;
            }
        }

        return false;
    }
}

internal static class TreatmentTranslationHelper
{
    private static readonly string[] SupportedLocales = ["en", "ar"];

    public static Dictionary<string, TreatmentTranslation> NormalizeTranslations(
        Dictionary<string, TreatmentTranslation>? input)
    {
        var result = new Dictionary<string, TreatmentTranslation>(StringComparer.OrdinalIgnoreCase);
        if (input is null) return result;

        foreach (var (rawKey, value) in input)
        {
            if (value is null) continue;
            var key = rawKey.Trim().ToLowerInvariant();
            if (!SupportedLocales.Contains(key, StringComparer.Ordinal)) continue;

            var normalizedFaqs = (value.Faqs ?? new List<FaqItem>())
                .Where(f => !string.IsNullOrWhiteSpace(f.Question) || !string.IsNullOrWhiteSpace(f.Answer))
                .Select(f => new FaqItem
                {
                    Question = (f.Question ?? string.Empty).Trim(),
                    Answer = (f.Answer ?? string.Empty).Trim()
                })
                .ToList();

            var normalized = new TreatmentTranslation
            {
                Title = (value.Title ?? string.Empty).Trim(),
                Summary = (value.Summary ?? string.Empty).Trim(),
                HtmlContent = value.HtmlContent.SanitizeMedicalHtml(),
                Faqs = normalizedFaqs,
                Seo = value.Seo ?? new SeoMetadata()
            };

            if (string.IsNullOrWhiteSpace(normalized.Title) &&
                string.IsNullOrWhiteSpace(normalized.Summary) &&
                string.IsNullOrWhiteSpace(normalized.HtmlContent) &&
                normalized.Faqs.Count == 0 &&
                string.IsNullOrWhiteSpace(normalized.Seo.MetaTitle) &&
                string.IsNullOrWhiteSpace(normalized.Seo.MetaDescription))
            {
                continue;
            }

            result[key] = normalized;
        }

        return result;
    }

    public static bool AreTranslationsChanged(
        Dictionary<string, TreatmentTranslation>? existing,
        Dictionary<string, TreatmentTranslation> updated)
    {
        var current = existing ?? new Dictionary<string, TreatmentTranslation>();
        foreach (var locale in SupportedLocales)
        {
            current.TryGetValue(locale, out var oldVal);
            updated.TryGetValue(locale, out var newVal);

            if (oldVal is null && newVal is null) continue;
            if (oldVal is null || newVal is null) return true;

            if (!string.Equals(oldVal.Title ?? string.Empty, newVal.Title ?? string.Empty, StringComparison.Ordinal) ||
                !string.Equals(oldVal.Summary ?? string.Empty, newVal.Summary ?? string.Empty, StringComparison.Ordinal) ||
                !string.Equals(oldVal.HtmlContent ?? string.Empty, newVal.HtmlContent ?? string.Empty, StringComparison.Ordinal) ||
                !string.Equals(oldVal.Seo?.MetaTitle ?? string.Empty, newVal.Seo?.MetaTitle ?? string.Empty, StringComparison.Ordinal) ||
                !string.Equals(oldVal.Seo?.MetaDescription ?? string.Empty, newVal.Seo?.MetaDescription ?? string.Empty, StringComparison.Ordinal))
            {
                return true;
            }

            var oldFaqs = oldVal.Faqs ?? new List<FaqItem>();
            var newFaqs = newVal.Faqs ?? new List<FaqItem>();
            if (oldFaqs.Count != newFaqs.Count) return true;
            for (var i = 0; i < oldFaqs.Count; i++)
            {
                if (!string.Equals(oldFaqs[i].Question?.Trim(), newFaqs[i].Question?.Trim(), StringComparison.Ordinal) ||
                    !string.Equals(oldFaqs[i].Answer?.Trim(), newFaqs[i].Answer?.Trim(), StringComparison.Ordinal))
                {
                    return true;
                }
            }
        }

        return false;
    }
}

// 5. DeleteTreatmentCommand
public record DeleteTreatmentCommand(string Id) : IRequest<Result>;

public class DeleteTreatmentCommandHandler : IRequestHandler<DeleteTreatmentCommand, Result>
{
    private readonly ITreatmentRepository _repository;
    private readonly IBlogPostRepository _blogRepository;
    private readonly INextJsRevalidationService _revalidationService;
    private readonly IImageStorageService _imageStorageService;

    public DeleteTreatmentCommandHandler(
        ITreatmentRepository repository,
        IBlogPostRepository blogRepository,
        INextJsRevalidationService revalidationService,
        IImageStorageService imageStorageService)
    {
        _repository = repository;
        _blogRepository = blogRepository;
        _revalidationService = revalidationService;
        _imageStorageService = imageStorageService;
    }

    public async Task<Result> Handle(DeleteTreatmentCommand request, CancellationToken cancellationToken)
    {
        var existing = await _repository.GetByIdAsync(request.Id, cancellationToken);
        if (existing is null)
        {
            return Result.Failure("Silinecek tedavi kaydı bulunamadı.");
        }

        await _repository.DeleteAsync(request.Id, cancellationToken);
        await TreatmentOrderHelper.ReorderAllTreatmentsAsync(
            _repository,
            null,
            0,
            cancellationToken);

        var mediaPath = existing.CoverImageUrl.ToNormalizedMediaPath();
        if (!string.IsNullOrWhiteSpace(mediaPath))
        {
            var usedInTreatments = await _repository.IsCoverImageInUseAsync(mediaPath, existing.Id, cancellationToken);
            var usedInBlogs = await _blogRepository.IsCoverImageInUseAsync(mediaPath, null, cancellationToken);
            if (!usedInTreatments && !usedInBlogs)
            {
                await _imageStorageService.DeleteNonCorporateImageIfAnyAsync(mediaPath, cancellationToken);
            }
        }

        await _revalidationService.RevalidatePathsAsync(
            new[] { "/", $"/{existing.Slug}", $"/kategori/{existing.CategorySlug}" },
            cancellationToken);

        return Result.Success("Tedavi sayfası başarıyla silindi.");
    }
}

// 6. ToggleTreatmentPublishCommand
public record ToggleTreatmentPublishCommand(string Id) : IRequest<Result<Treatment>>;

public class ToggleTreatmentPublishCommandHandler : IRequestHandler<ToggleTreatmentPublishCommand, Result<Treatment>>
{
    private readonly ITreatmentRepository _repository;
    private readonly INextJsRevalidationService _revalidationService;

    public ToggleTreatmentPublishCommandHandler(
        ITreatmentRepository repository,
        INextJsRevalidationService revalidationService)
    {
        _repository = repository;
        _revalidationService = revalidationService;
    }

    public async Task<Result<Treatment>> Handle(ToggleTreatmentPublishCommand request, CancellationToken cancellationToken)
    {
        var existing = await _repository.GetByIdAsync(request.Id, cancellationToken);
        if (existing is null)
        {
            return Result<Treatment>.Failure("Durumu değiştirilecek tedavi kaydı bulunamadı.");
        }

        existing.IsPublished = !existing.IsPublished;
        existing.UpdatedAt = DateTime.UtcNow;

        await _repository.UpdateAsync(existing, cancellationToken);
        await _revalidationService.RevalidatePathsAsync(
            new[] { "/", $"/{existing.Slug}", $"/kategori/{existing.CategorySlug}" },
            cancellationToken);

        var statusMsg = existing.IsPublished
            ? "Tedavi sayfası yayına alındı."
            : "Tedavi sayfası taslağa çekildi (gizlendi).";

        return Result<Treatment>.Success(existing, statusMsg);
    }
}
