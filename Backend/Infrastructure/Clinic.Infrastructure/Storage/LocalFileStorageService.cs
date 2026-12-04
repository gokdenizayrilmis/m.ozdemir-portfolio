using Clinic.Application.Common.Interfaces;
using Clinic.Infrastructure.Settings;
using Microsoft.AspNetCore.Hosting;
using Microsoft.Extensions.Options;

namespace Clinic.Infrastructure.Storage;

/// <summary>
/// Stores media on the local file system under <see cref="StorageSettings.UploadsPath"/>
/// (a Render persistent disk in production). Public URLs are always "/uploads/{folder}/{file}".
/// </summary>
public class LocalFileStorageService : IImageStorageService
{
    private const string PublicPrefix = "/uploads/";

    private readonly string _uploadsRoot;

    public LocalFileStorageService(IWebHostEnvironment env, IOptions<StorageSettings> storageOptions)
    {
        _uploadsRoot = StorageSettings.ResolveUploadsRoot(
            storageOptions.Value.UploadsPath,
            env.WebRootPath,
            env.ContentRootPath);
    }

    private static bool IsPathInsideRoot(string fullPath, string rootPath)
    {
        var normalizedRoot = rootPath.TrimEnd(Path.DirectorySeparatorChar, Path.AltDirectorySeparatorChar)
                           + Path.DirectorySeparatorChar;
        return fullPath.StartsWith(normalizedRoot, StringComparison.OrdinalIgnoreCase);
    }

    public async Task<string> UploadImageAsync(
        Stream fileStream,
        string fileName,
        string contentType,
        string folder = "general",
        CancellationToken cancellationToken = default)
    {
        var cleanSubFolder = string.IsNullOrWhiteSpace(folder)
            ? "general"
            : folder.Trim('/', '\\');

        if (cleanSubFolder.StartsWith("uploads/", StringComparison.OrdinalIgnoreCase) ||
            cleanSubFolder.StartsWith("uploads\\", StringComparison.OrdinalIgnoreCase))
        {
            cleanSubFolder = cleanSubFolder.Substring("uploads".Length).Trim('/', '\\');
        }

        if (string.Equals(cleanSubFolder, "uploads", StringComparison.OrdinalIgnoreCase) ||
            string.IsNullOrWhiteSpace(cleanSubFolder))
        {
            cleanSubFolder = "general";
        }

        var targetDirectory = Path.GetFullPath(Path.Combine(_uploadsRoot, cleanSubFolder));
        if (!IsPathInsideRoot(targetDirectory, _uploadsRoot))
        {
            throw new ArgumentException("Geçersiz yükleme klasörü yolu.", nameof(folder));
        }

        Directory.CreateDirectory(targetDirectory);

        var extension = Path.GetExtension(fileName).ToLowerInvariant();
        if (string.IsNullOrWhiteSpace(extension))
        {
            extension = ".webp";
        }

        var safeFileName = $"{Guid.NewGuid():N}{extension}";
        var fullPath = Path.GetFullPath(Path.Combine(targetDirectory, safeFileName));
        if (!IsPathInsideRoot(fullPath, _uploadsRoot))
        {
            throw new ArgumentException("Geçersiz dosya yolu.", nameof(fileName));
        }

        await using (var outputStream = new FileStream(fullPath, FileMode.CreateNew, FileAccess.Write))
        {
            await fileStream.CopyToAsync(outputStream, cancellationToken);
        }

        return $"{PublicPrefix}{cleanSubFolder.Replace('\\', '/')}/{safeFileName}";
    }

    public Task<bool> DeleteImageAsync(string imageUrl, CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(imageUrl))
            return Task.FromResult(false);

        var pathPart = imageUrl.Trim();
        if (Uri.TryCreate(pathPart, UriKind.Absolute, out var absoluteUri))
        {
            pathPart = absoluteUri.AbsolutePath;
        }

        // "/uploads/treatments/x.png" -> "treatments/x.png", resolved against the uploads root
        // (which may be a mounted disk outside wwwroot).
        var prefixIndex = pathPart.IndexOf(PublicPrefix, StringComparison.OrdinalIgnoreCase);
        if (prefixIndex < 0)
            return Task.FromResult(false);

        var relativePath = pathPart[(prefixIndex + PublicPrefix.Length)..]
            .Replace('/', Path.DirectorySeparatorChar);
        var fullPath = Path.GetFullPath(Path.Combine(_uploadsRoot, relativePath));

        // Path traversal koruması: yalnızca uploads kökü altındaki dosyalar silinebilir.
        if (!IsPathInsideRoot(fullPath, _uploadsRoot))
        {
            return Task.FromResult(false);
        }

        if (File.Exists(fullPath))
        {
            File.Delete(fullPath);
            return Task.FromResult(true);
        }

        return Task.FromResult(false);
    }
}
