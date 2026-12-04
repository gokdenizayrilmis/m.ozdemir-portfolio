using Clinic.Application.Common.Extensions;
using Clinic.Application.Common.Interfaces;
using Clinic.Application.Common.Models;
using Clinic.Domain.Entities;
using Clinic.Domain.ValueObjects;
using FluentValidation;
using MediatR;

namespace Clinic.Application.Features.Blogs;

// 1. GetAllBlogsQuery
public record GetAllBlogsQuery(string? Tag = null, bool OnlyPublished = true)
    : IRequest<Result<List<BlogPost>>>;

public class GetAllBlogsQueryHandler : IRequestHandler<GetAllBlogsQuery, Result<List<BlogPost>>>
{
    private readonly IBlogPostRepository _repository;

    public GetAllBlogsQueryHandler(IBlogPostRepository repository)
    {
        _repository = repository;
    }

    public async Task<Result<List<BlogPost>>> Handle(GetAllBlogsQuery request, CancellationToken cancellationToken)
    {
        var blogs = await _repository.GetAllAsync(request.Tag, request.OnlyPublished, cancellationToken);
        return Result<List<BlogPost>>.Success(blogs);
    }
}

// 2. GetBlogBySlugQuery
public record GetBlogBySlugQuery(string Slug, bool IncludeUnpublished = false)
    : IRequest<Result<BlogPost>>;

public class GetBlogBySlugQueryHandler : IRequestHandler<GetBlogBySlugQuery, Result<BlogPost>>
{
    private readonly IBlogPostRepository _repository;

    public GetBlogBySlugQueryHandler(IBlogPostRepository repository)
    {
        _repository = repository;
    }

    public async Task<Result<BlogPost>> Handle(GetBlogBySlugQuery request, CancellationToken cancellationToken)
    {
        var blog = await _repository.GetBySlugAsync(request.Slug, cancellationToken);
        if (blog is null || (!request.IncludeUnpublished && !blog.IsPublished))
        {
            return Result<BlogPost>.Failure($"'{request.Slug}' adresine sahip blog yazısı bulunamadı.");
        }

        return Result<BlogPost>.Success(blog);
    }
}

// 3. CreateBlogCommand
public record CreateBlogCommand(
    string Title,
    string Slug,
    string Summary,
    string HtmlContent,
    string CoverImageUrl,
    string? Author,
    bool IsPublished,
    List<string>? Tags,
    SeoMetadata? Seo,
    Dictionary<string, BlogPostTranslation>? Translations = null
) : IRequest<Result<BlogPost>>;

public class CreateBlogCommandValidator : AbstractValidator<CreateBlogCommand>
{
    public CreateBlogCommandValidator()
    {
        RuleFor(x => x.Title).NotEmpty().WithMessage("Blog başlığı zorunludur.");
        RuleFor(x => x.Slug)
            .NotEmpty().WithMessage("URL Slug alanı zorunludur.")
            .Must(slug => slug.IsValidSlug()).WithMessage("URL slug yalnızca küçük harf (a-z), rakam ve tire içerebilir; boşluk, Türkçe karakter veya '/' kullanılamaz (örn. akne-tedavisi).");
        RuleFor(x => x.Summary).NotEmpty().WithMessage("Özet açıklama zorunludur.");
        RuleFor(x => x.HtmlContent).NotEmpty().WithMessage("Blog içeriği zorunludur.");
    }
}

public class CreateBlogCommandHandler : IRequestHandler<CreateBlogCommand, Result<BlogPost>>
{
    private readonly IBlogPostRepository _repository;
    private readonly INextJsRevalidationService _revalidationService;

    public CreateBlogCommandHandler(
        IBlogPostRepository repository,
        INextJsRevalidationService revalidationService)
    {
        _repository = repository;
        _revalidationService = revalidationService;
    }

    public async Task<Result<BlogPost>> Handle(CreateBlogCommand request, CancellationToken cancellationToken)
    {
        var normalizedSlug = request.Slug.ToNormalizedSlug();
        if (await _repository.ExistsBySlugAsync(normalizedSlug, null, cancellationToken))
        {
            return Result<BlogPost>.Failure($"'{normalizedSlug}' URL slug değeri zaten başka bir blog yazısında kullanılıyor.");
        }

        var blog = new BlogPost
        {
            Title = request.Title.Trim(),
            Slug = normalizedSlug,
            Summary = request.Summary.Trim(),
            HtmlContent = request.HtmlContent.SanitizeMedicalHtml(),
            CoverImageUrl = request.CoverImageUrl.ToNormalizedMediaPath(),
            Author = string.IsNullOrWhiteSpace(request.Author) ? "Prof. Dr. Mustafa Özdemir" : request.Author.Trim(),
            PublishedAt = DateTime.UtcNow,
            IsPublished = request.IsPublished,
            Tags = request.Tags ?? new List<string>(),
            Seo = request.Seo ?? new SeoMetadata
            {
                MetaTitle = $"{request.Title.Trim()} | Prof. Dr. Mustafa Özdemir",
                MetaDescription = request.Summary.Trim(),
                SchemaType = "MedicalScholarlyArticle"
            },
            Translations = BlogTranslationHelper.NormalizeTranslations(request.Translations)
        };

        await _repository.CreateAsync(blog, cancellationToken);
        await _revalidationService.RevalidatePathsAsync(new[] { "/", "/blog", $"/blog/{blog.Slug}" }, cancellationToken);

        return Result<BlogPost>.Success(blog, "Blog yazısı başarıyla oluşturuldu.");
    }
}

// 4. UpdateBlogCommand
public record UpdateBlogCommand(
    string Id,
    string Title,
    string Slug,
    string Summary,
    string HtmlContent,
    string CoverImageUrl,
    string? Author,
    bool IsPublished,
    List<string>? Tags,
    SeoMetadata? Seo,
    Dictionary<string, BlogPostTranslation>? Translations = null
) : IRequest<Result<BlogPost>>;

public class UpdateBlogCommandValidator : AbstractValidator<UpdateBlogCommand>
{
    public UpdateBlogCommandValidator()
    {
        RuleFor(x => x.Id).NotEmpty().WithMessage("Blog ID zorunludur.");
        RuleFor(x => x.Title).NotEmpty().WithMessage("Blog başlığı zorunludur.");
        RuleFor(x => x.Slug)
            .NotEmpty().WithMessage("URL Slug alanı zorunludur.")
            .Must(slug => slug.IsValidSlug()).WithMessage("URL slug yalnızca küçük harf (a-z), rakam ve tire içerebilir; boşluk, Türkçe karakter veya '/' kullanılamaz (örn. akne-tedavisi).");
        RuleFor(x => x.Summary).NotEmpty().WithMessage("Özet açıklama zorunludur.");
        RuleFor(x => x.HtmlContent).NotEmpty().WithMessage("Blog içeriği zorunludur.");
    }
}

public class UpdateBlogCommandHandler : IRequestHandler<UpdateBlogCommand, Result<BlogPost>>
{
    private readonly IBlogPostRepository _repository;
    private readonly INextJsRevalidationService _revalidationService;

    public UpdateBlogCommandHandler(
        IBlogPostRepository repository,
        INextJsRevalidationService revalidationService)
    {
        _repository = repository;
        _revalidationService = revalidationService;
    }

    public async Task<Result<BlogPost>> Handle(UpdateBlogCommand request, CancellationToken cancellationToken)
    {
        var existing = await _repository.GetByIdAsync(request.Id, cancellationToken);
        if (existing is null)
        {
            return Result<BlogPost>.Failure("Güncellenecek blog yazısı bulunamadı.");
        }

        var oldSlug = existing.Slug;
        var normalizedSlug = request.Slug.ToNormalizedSlug();
        if (await _repository.ExistsBySlugAsync(normalizedSlug, request.Id, cancellationToken))
        {
            return Result<BlogPost>.Failure($"'{normalizedSlug}' URL slug değeri başka bir blog yazısında kullanılıyor.");
        }

        var trimmedTitle = request.Title.Trim();
        var trimmedSummary = request.Summary.Trim();
        var sanitizedHtml = request.HtmlContent.SanitizeMedicalHtml();
        var normalizedCover = request.CoverImageUrl.ToNormalizedMediaPath();
        var trimmedAuthor = string.IsNullOrWhiteSpace(request.Author) ? existing.Author : request.Author.Trim();
        var newTags = request.Tags ?? new List<string>();
        var normalizedTranslations = request.Translations is not null
            ? BlogTranslationHelper.NormalizeTranslations(request.Translations)
            : (existing.Translations ?? new Dictionary<string, BlogPostTranslation>());

        var hasContentChanged =
            !string.Equals(existing.Title, trimmedTitle, StringComparison.Ordinal) ||
            !string.Equals(existing.Slug, normalizedSlug, StringComparison.Ordinal) ||
            !string.Equals(existing.Summary, trimmedSummary, StringComparison.Ordinal) ||
            !string.Equals(existing.HtmlContent, sanitizedHtml, StringComparison.Ordinal) ||
            !string.Equals(existing.CoverImageUrl, normalizedCover, StringComparison.Ordinal) ||
            !string.Equals(existing.Author, trimmedAuthor, StringComparison.Ordinal) ||
            !(existing.Tags ?? new List<string>()).SequenceEqual(newTags, StringComparer.Ordinal) ||
            BlogTranslationHelper.AreTranslationsChanged(existing.Translations, normalizedTranslations);

        existing.Title = trimmedTitle;
        existing.Slug = normalizedSlug;
        existing.Summary = trimmedSummary;
        existing.HtmlContent = sanitizedHtml;
        existing.CoverImageUrl = normalizedCover;
        existing.Author = trimmedAuthor;
        existing.IsPublished = request.IsPublished;
        existing.Tags = newTags;
        existing.Seo = request.Seo ?? existing.Seo;
        existing.Translations = normalizedTranslations;

        if (hasContentChanged)
        {
            existing.UpdatedAt = DateTime.UtcNow;
        }

        await _repository.UpdateAsync(existing, cancellationToken);
        await _revalidationService.RevalidatePathsAsync(
            new[] { "/", "/blog", $"/blog/{oldSlug}", $"/blog/{existing.Slug}" },
            cancellationToken);

        return Result<BlogPost>.Success(existing, "Blog yazısı başarıyla güncellendi.");
    }
}

// 5. DeleteBlogCommand
public record DeleteBlogCommand(string Id) : IRequest<Result>;

public class DeleteBlogCommandHandler : IRequestHandler<DeleteBlogCommand, Result>
{
    private readonly IBlogPostRepository _repository;
    private readonly ITreatmentRepository _treatmentRepository;
    private readonly INextJsRevalidationService _revalidationService;
    private readonly IImageStorageService _imageStorageService;

    public DeleteBlogCommandHandler(
        IBlogPostRepository repository,
        ITreatmentRepository treatmentRepository,
        INextJsRevalidationService revalidationService,
        IImageStorageService imageStorageService)
    {
        _repository = repository;
        _treatmentRepository = treatmentRepository;
        _revalidationService = revalidationService;
        _imageStorageService = imageStorageService;
    }

    public async Task<Result> Handle(DeleteBlogCommand request, CancellationToken cancellationToken)
    {
        var existing = await _repository.GetByIdAsync(request.Id, cancellationToken);
        if (existing is null)
        {
            return Result.Failure("Silinecek blog yazısı bulunamadı.");
        }

        await _repository.DeleteAsync(request.Id, cancellationToken);

        var mediaPath = existing.CoverImageUrl.ToNormalizedMediaPath();
        if (!string.IsNullOrWhiteSpace(mediaPath))
        {
            var usedInBlogs = await _repository.IsCoverImageInUseAsync(mediaPath, existing.Id, cancellationToken);
            var usedInTreatments = await _treatmentRepository.IsCoverImageInUseAsync(mediaPath, null, cancellationToken);
            if (!usedInBlogs && !usedInTreatments)
            {
                await _imageStorageService.DeleteNonCorporateImageIfAnyAsync(mediaPath, cancellationToken);
            }
        }

        await _revalidationService.RevalidatePathsAsync(new[] { "/", "/blog", $"/blog/{existing.Slug}" }, cancellationToken);

        return Result.Success("Blog yazısı başarıyla silindi.");
    }
}

// 6. ToggleBlogPublishCommand
public record ToggleBlogPublishCommand(string Id) : IRequest<Result<BlogPost>>;

public class ToggleBlogPublishCommandHandler : IRequestHandler<ToggleBlogPublishCommand, Result<BlogPost>>
{
    private readonly IBlogPostRepository _repository;
    private readonly INextJsRevalidationService _revalidationService;

    public ToggleBlogPublishCommandHandler(
        IBlogPostRepository repository,
        INextJsRevalidationService revalidationService)
    {
        _repository = repository;
        _revalidationService = revalidationService;
    }

    public async Task<Result<BlogPost>> Handle(ToggleBlogPublishCommand request, CancellationToken cancellationToken)
    {
        var existing = await _repository.GetByIdAsync(request.Id, cancellationToken);
        if (existing is null)
        {
            return Result<BlogPost>.Failure("Durumu değiştirilecek blog yazısı bulunamadı.");
        }

        existing.IsPublished = !existing.IsPublished;
        existing.UpdatedAt = DateTime.UtcNow;

        await _repository.UpdateAsync(existing, cancellationToken);
        await _revalidationService.RevalidatePathsAsync(
            new[] { "/", "/blog", $"/blog/{existing.Slug}" },
            cancellationToken);

        var statusMsg = existing.IsPublished
            ? "Makale yayına alındı."
            : "Makale taslağa çekildi (gizlendi).";

        return Result<BlogPost>.Success(existing, statusMsg);
    }
}

internal static class BlogTranslationHelper
{
    private static readonly string[] SupportedLocales = ["en", "ar"];

    public static Dictionary<string, BlogPostTranslation> NormalizeTranslations(
        Dictionary<string, BlogPostTranslation>? input)
    {
        var result = new Dictionary<string, BlogPostTranslation>(StringComparer.OrdinalIgnoreCase);
        if (input is null) return result;

        foreach (var (rawKey, value) in input)
        {
            if (value is null) continue;
            var key = rawKey.Trim().ToLowerInvariant();
            if (!SupportedLocales.Contains(key, StringComparer.Ordinal)) continue;

            var normalizedTags = (value.Tags ?? new List<string>())
                .Where(t => !string.IsNullOrWhiteSpace(t))
                .Select(t => t.Trim())
                .ToList();

            var normalized = new BlogPostTranslation
            {
                Title = (value.Title ?? string.Empty).Trim(),
                Summary = (value.Summary ?? string.Empty).Trim(),
                HtmlContent = value.HtmlContent.SanitizeMedicalHtml(),
                Tags = normalizedTags,
                Seo = value.Seo ?? new SeoMetadata { SchemaType = "MedicalScholarlyArticle" }
            };

            if (string.IsNullOrWhiteSpace(normalized.Title) &&
                string.IsNullOrWhiteSpace(normalized.Summary) &&
                string.IsNullOrWhiteSpace(normalized.HtmlContent) &&
                normalized.Tags.Count == 0 &&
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
        Dictionary<string, BlogPostTranslation>? existing,
        Dictionary<string, BlogPostTranslation> updated)
    {
        var current = existing ?? new Dictionary<string, BlogPostTranslation>();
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

            var oldTags = oldVal.Tags ?? new List<string>();
            var newTags = newVal.Tags ?? new List<string>();
            if (!oldTags.SequenceEqual(newTags, StringComparer.Ordinal)) return true;
        }

        return false;
    }
}


