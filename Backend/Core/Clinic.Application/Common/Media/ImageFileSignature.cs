namespace Clinic.Application.Common.Media;

/// <summary>
/// Identifies an uploaded image by its leading bytes rather than its file name or
/// Content-Type header, both of which the client controls. SVG is intentionally not
/// supported: it can carry script and would run on the API origin.
/// </summary>
public static class ImageFileSignature
{
    public const int HeaderLength = 16;

    public record DetectedImage(string Extension, string ContentType);

    private static readonly byte[] Jpeg = [0xFF, 0xD8, 0xFF];
    private static readonly byte[] Png = [0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A];

    public static DetectedImage? Detect(ReadOnlySpan<byte> header)
    {
        if (header.StartsWith(Jpeg))
            return new DetectedImage(".jpg", "image/jpeg");

        if (header.StartsWith(Png))
            return new DetectedImage(".png", "image/png");

        // RIFF....WEBP
        if (header.Length >= 12 &&
            header[..4].SequenceEqual("RIFF"u8) &&
            header.Slice(8, 4).SequenceEqual("WEBP"u8))
            return new DetectedImage(".webp", "image/webp");

        // ISO-BMFF: ....ftypavif / ....ftypavis
        if (header.Length >= 12 &&
            header.Slice(4, 4).SequenceEqual("ftyp"u8) &&
            (header.Slice(8, 4).SequenceEqual("avif"u8) || header.Slice(8, 4).SequenceEqual("avis"u8)))
            return new DetectedImage(".avif", "image/avif");

        return null;
    }
}
