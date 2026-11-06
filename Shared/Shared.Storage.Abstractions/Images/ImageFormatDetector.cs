namespace Shared.Storage.Images;

/// <summary>
/// Определяет формат изображения по сигнатуре в начале файла.
/// Расширению и Content-Type из запроса верить нельзя: их задаёт клиент.
/// </summary>
public static class ImageFormatDetector
{
    /// <summary>Сколько байт начала файла нужно для распознавания.</summary>
    public const int HeaderLength = 12;

    private static ReadOnlySpan<byte> JpegSignature => [0xFF, 0xD8, 0xFF];
    private static ReadOnlySpan<byte> PngSignature => [0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A];
    private static ReadOnlySpan<byte> RiffSignature => "RIFF"u8;
    private static ReadOnlySpan<byte> WebpSignature => "WEBP"u8;

    /// <summary>
    /// Формат изображения по первым байтам файла.
    /// </summary>
    /// <param name="header">Начало файла (не меньше <see cref="HeaderLength"/> байт для WebP).</param>
    /// <returns>Формат или <c>null</c>, если это не JPEG, PNG или WebP.</returns>
    public static ImageFormat? Detect(ReadOnlySpan<byte> header)
    {
        if (header.StartsWith(JpegSignature))
        {
            return ImageFormat.Jpeg;
        }

        if (header.StartsWith(PngSignature))
        {
            return ImageFormat.Png;
        }

        // WebP: "RIFF" <размер, 4 байта> "WEBP"
        if (header.Length >= HeaderLength && header.StartsWith(RiffSignature) && header[8..12].SequenceEqual(WebpSignature))
        {
            return ImageFormat.Webp;
        }

        return null;
    }

    /// <summary>MIME-тип формата.</summary>
    public static string GetContentType(ImageFormat format) => format switch
    {
        ImageFormat.Jpeg => "image/jpeg",
        ImageFormat.Png => "image/png",
        ImageFormat.Webp => "image/webp",
        _ => throw new ArgumentOutOfRangeException(nameof(format), format, null),
    };

    /// <summary>Расширение файла с точкой.</summary>
    public static string GetExtension(ImageFormat format) => format switch
    {
        ImageFormat.Jpeg => ".jpg",
        ImageFormat.Png => ".png",
        ImageFormat.Webp => ".webp",
        _ => throw new ArgumentOutOfRangeException(nameof(format), format, null),
    };
}
