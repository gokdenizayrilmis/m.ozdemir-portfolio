using Clinic.Application.Common.Interfaces;
using Clinic.Application.Common.Media;
using Clinic.Application.Common.Models;
using Clinic.Domain.Constants;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;

namespace Clinic.WebAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class MediaController : ControllerBase
{
    private const long MaxUploadBytes = 10 * 1024 * 1024; // 10 MB

    private static readonly HashSet<string> AllowedFolders = new(StringComparer.OrdinalIgnoreCase)
    {
        "general", "blogs", "treatments", "corporate"
    };

    private readonly IImageStorageService _imageStorageService;

    public MediaController(IImageStorageService imageStorageService)
    {
        _imageStorageService = imageStorageService;
    }

    [HttpPost("upload")]
    [EnableRateLimiting(RateLimitPolicies.AdminMediaUpload)]
    [RequestSizeLimit(MaxUploadBytes + 64 * 1024)] // file + multipart overhead
    public async Task<IActionResult> UploadImage(
        [FromForm] IFormFile file,
        [FromQuery] string folder = "general",
        CancellationToken cancellationToken = default)
    {
        if (file is null || file.Length == 0)
        {
            return BadRequest(Result<string>.Failure("Yüklenecek görsel dosyası seçilmedi."));
        }

        if (file.Length > MaxUploadBytes)
        {
            return BadRequest(Result<string>.Failure("Görsel boyutu en fazla 10 MB olabilir."));
        }

        var targetFolder = string.IsNullOrWhiteSpace(folder) ? "general" : folder.Trim().ToLowerInvariant();
        if (!AllowedFolders.Contains(targetFolder))
        {
            return BadRequest(Result<string>.Failure("Geçersiz yükleme klasörü."));
        }

        // Buffer the upload so the real format can be read from its first bytes. The client's
        // file name and Content-Type are ignored: the stored extension comes from the content.
        await using var buffer = new MemoryStream((int)file.Length);
        await file.CopyToAsync(buffer, cancellationToken);

        var detected = ImageFileSignature.Detect(
            buffer.GetBuffer().AsSpan(0, (int)Math.Min(buffer.Length, ImageFileSignature.HeaderLength)));
        if (detected is null)
        {
            return BadRequest(Result<string>.Failure(
                "Dosya geçerli bir görsel değil. Yalnızca JPG, PNG, WEBP ve AVIF formatları desteklenmektedir."));
        }

        buffer.Position = 0;
        var relativePath = await _imageStorageService.UploadImageAsync(
            buffer,
            $"image{detected.Extension}",
            detected.ContentType,
            targetFolder,
            cancellationToken);

        return Ok(Result<string>.Success(relativePath, "Görsel başarıyla yüklendi."));
    }

    [HttpDelete]
    [EnableRateLimiting(RateLimitPolicies.AdminWrite)]
    public async Task<IActionResult> DeleteImage(
        [FromQuery] string? fileUrl = null,
        [FromQuery] string? imageUrl = null,
        CancellationToken cancellationToken = default)
    {
        var targetUrl = !string.IsNullOrWhiteSpace(fileUrl) ? fileUrl : imageUrl;
        if (string.IsNullOrWhiteSpace(targetUrl))
        {
            return BadRequest(Result.Failure("Silinecek görsel URL'si belirtilmedi."));
        }

        var deleted = await _imageStorageService.DeleteImageAsync(targetUrl, cancellationToken);
        return deleted
            ? Ok(Result.Success("Görsel başarıyla silindi."))
            : NotFound(Result.Failure("Silinecek görsel bulunamadı."));
    }
}
