using Clinic.Application.Common.Extensions;
using Clinic.Application.Common.Interfaces;
using Clinic.Application.Common.Models;
using Clinic.Application.Common.Validation;
using Clinic.Domain.Constants;
using Clinic.Domain.Entities;
using Clinic.Domain.ValueObjects;
using FluentValidation;
using MediatR;

namespace Clinic.Application.Features.AdminUsers;

public record AdminUserDto(string Id, string Email, string FullName, string Role, DateTime CreatedAt);

// 1. GetAdminUsersQuery
public record GetAdminUsersQuery : IRequest<Result<List<AdminUserDto>>>;

public class GetAdminUsersQueryHandler : IRequestHandler<GetAdminUsersQuery, Result<List<AdminUserDto>>>
{
    private readonly IAdminUserRepository _repository;

    public GetAdminUsersQueryHandler(IAdminUserRepository repository)
    {
        _repository = repository;
    }

    public async Task<Result<List<AdminUserDto>>> Handle(GetAdminUsersQuery request, CancellationToken cancellationToken)
    {
        var users = await _repository.GetAllAsync(cancellationToken);
        return Result<List<AdminUserDto>>.Success(users.Select(ToDto).ToList());
    }

    internal static AdminUserDto ToDto(AdminUser user) =>
        new(user.Id, user.Email, user.FullName, user.Role, user.CreatedAt);
}

// 2. CreateAdminUserCommand (only callable by an authenticated admin)
public record CreateAdminUserCommand(string FullName, string Email, string Password)
    : IRequest<Result<AdminUserDto>>;

public class CreateAdminUserCommandValidator : AbstractValidator<CreateAdminUserCommand>
{
    public CreateAdminUserCommandValidator()
    {
        RuleFor(x => x.FullName)
            .NotEmpty().WithMessage("Ad soyad zorunludur.")
            .MaximumLength(120).WithMessage("Ad soyad en fazla 120 karakter olabilir.");
        RuleFor(x => x.Email)
            .NotEmpty().WithMessage("E-posta adresi zorunludur.")
            .EmailAddress().WithMessage("Geçerli bir e-posta adresi giriniz.")
            .MaximumLength(254);
        RuleFor(x => x.Password).AdminPassword();
    }
}

public class CreateAdminUserCommandHandler : IRequestHandler<CreateAdminUserCommand, Result<AdminUserDto>>
{
    private readonly IAdminUserRepository _repository;
    private readonly IPasswordHasher _passwordHasher;

    public CreateAdminUserCommandHandler(IAdminUserRepository repository, IPasswordHasher passwordHasher)
    {
        _repository = repository;
        _passwordHasher = passwordHasher;
    }

    public async Task<Result<AdminUserDto>> Handle(CreateAdminUserCommand request, CancellationToken cancellationToken)
    {
        var email = request.Email.ToNormalizedEmail();
        if (await _repository.GetByEmailAsync(email, cancellationToken) is not null)
        {
            return Result<AdminUserDto>.Failure("Bu e-posta adresiyle kayıtlı bir yönetici zaten var.");
        }

        var user = AdminUserFactory.Create(request.FullName, email, request.Password, _passwordHasher);
        await _repository.CreateAsync(user, cancellationToken);

        return Result<AdminUserDto>.Success(
            GetAdminUsersQueryHandler.ToDto(user),
            "Yönetici hesabı oluşturuldu.");
    }
}

// 3. EnsureInitialSetupCommand: one-time production bootstrap, driven by env variables at startup.
//    Creates the first admin only while the admin collection is empty, and seeds the default
//    categories only while the category collection is empty. Safe to run on every boot.
public record EnsureInitialSetupCommand(string AdminFullName, string AdminEmail, string AdminPassword)
    : IRequest<Result<string>>;

public class EnsureInitialSetupCommandValidator : AbstractValidator<EnsureInitialSetupCommand>
{
    public EnsureInitialSetupCommandValidator()
    {
        RuleFor(x => x.AdminFullName).NotEmpty().WithMessage("InitialSetup__AdminFullName boş olamaz.");
        RuleFor(x => x.AdminEmail).NotEmpty().EmailAddress().WithMessage("InitialSetup__AdminEmail geçerli bir e-posta olmalıdır.");
        RuleFor(x => x.AdminPassword).AdminPassword();
    }
}

public class EnsureInitialSetupCommandHandler : IRequestHandler<EnsureInitialSetupCommand, Result<string>>
{
    private readonly IAdminUserRepository _adminUserRepository;
    private readonly ICategoryRepository _categoryRepository;
    private readonly IPasswordHasher _passwordHasher;

    public EnsureInitialSetupCommandHandler(
        IAdminUserRepository adminUserRepository,
        ICategoryRepository categoryRepository,
        IPasswordHasher passwordHasher)
    {
        _adminUserRepository = adminUserRepository;
        _categoryRepository = categoryRepository;
        _passwordHasher = passwordHasher;
    }

    public async Task<Result<string>> Handle(EnsureInitialSetupCommand request, CancellationToken cancellationToken)
    {
        var steps = new List<string>();

        if (await _adminUserRepository.AnyAsync(cancellationToken))
        {
            steps.Add("Yönetici hesabı zaten var, yeni hesap oluşturulmadı");
        }
        else
        {
            var email = request.AdminEmail.ToNormalizedEmail();
            var admin = AdminUserFactory.Create(request.AdminFullName, email, request.AdminPassword, _passwordHasher);
            await _adminUserRepository.CreateAsync(admin, cancellationToken);
            steps.Add($"İlk yönetici hesabı oluşturuldu ({email})");
        }

        if (await _categoryRepository.AnyAsync(cancellationToken))
        {
            steps.Add("Kategoriler zaten var, varsayılan kategoriler eklenmedi");
        }
        else
        {
            foreach (var category in DefaultCategories.Create())
            {
                await _categoryRepository.CreateAsync(category, cancellationToken);
            }
            steps.Add("Varsayılan 4 kategori eklendi");
        }

        return Result<string>.Success(string.Join("; ", steps) + ".");
    }
}

internal static class AdminUserFactory
{
    public static AdminUser Create(string fullName, string normalizedEmail, string password, IPasswordHasher hasher) =>
        new()
        {
            FullName = fullName.Trim(),
            Email = normalizedEmail,
            PasswordHash = hasher.HashPassword(password),
            Role = AppRoles.Admin,
            CreatedAt = DateTime.UtcNow
        };
}

/// <summary>
/// The four main branches the public navigation is built around (see Frontend Header.tsx
/// MAIN_BRANCH_SLUGS). EN/AR titles come from the frontend dictionaries until translated.
/// </summary>
internal static class DefaultCategories
{
    public static IEnumerable<Category> Create()
    {
        yield return Build(1, "Dermatoloji", "dermatoloji",
            "Akne, rozasea, egzama, sedef, vitiligo, HPV genital siğil ve ben taraması.",
            "Klinik Dermatoloji Tedavileri | Prof. Dr. Mustafa Özdemir",
            "İstanbul Bakırköy Ataköy'de klinik dermatoloji tanı ve tedavileri.");
        yield return Build(2, "Kozmetik Dermatoloji", "kozmetik-dermatoloji",
            "Ameliyatsız ip askısı, peeling, leke tedavileri, aşırı terleme ve mezoterapi.",
            "Kozmetik Dermatoloji | Prof. Dr. Mustafa Özdemir",
            "Uzman dermatolog kontrolünde estetik dermatoloji uygulamaları.");
        yield return Build(3, "Saç Hastalıkları", "sac-hastaliklari",
            "Saç dökülmesi, saç kıran (alopesi) ve saç mezoterapisi protokolleri.",
            "Saç Hastalıkları ve Tedavisi | Prof. Dr. Mustafa Özdemir",
            "Saç dökülmesi ve saç mezoterapisi tedavileri.");
        yield return Build(4, "Lazer Tedavileri", "lazer",
            "Lazerle leke tedavisi, dövme silme, kılcal damar ve cilt yenileme.",
            "Lazerle Cilt ve Leke Tedavileri | Prof. Dr. Mustafa Özdemir",
            "İleri teknoloji lazer sistemleri ile leke ve dövme silme.");
    }

    private static Category Build(int order, string title, string slug, string description, string metaTitle, string metaDescription) =>
        new()
        {
            Title = title,
            Slug = slug,
            Description = description,
            DisplayOrder = order,
            Seo = new SeoMetadata { MetaTitle = metaTitle, MetaDescription = metaDescription },
            CreatedAt = DateTime.UtcNow
        };
}
