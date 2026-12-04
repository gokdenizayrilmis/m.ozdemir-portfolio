using System.Text;
using FluentValidation;

namespace Clinic.Application.Common.Validation;

public static class AdminPasswordRules
{
    public const int MinLength = 12;

    // BCrypt only uses the first 72 bytes of the input; anything longer would be silently ignored.
    public const int MaxUtf8Bytes = 72;

    public static IRuleBuilderOptions<T, string> AdminPassword<T>(this IRuleBuilder<T, string> rule) =>
        rule
            .NotEmpty().WithMessage("Şifre zorunludur.")
            .MinimumLength(MinLength).WithMessage($"Şifre en az {MinLength} karakter olmalıdır.")
            .Must(p => p is null || Encoding.UTF8.GetByteCount(p) <= MaxUtf8Bytes)
            .WithMessage("Şifre çok uzun (en fazla 72 bayt; Türkçe karakterler 2 bayt sayılır).");
}
