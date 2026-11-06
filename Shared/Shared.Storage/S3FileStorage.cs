using Amazon.S3;
using Amazon.S3.Model;
using Microsoft.Extensions.Options;

namespace Shared.Storage;

/// <summary>
/// Файловое хранилище поверх S3 API (MinIO, Yandex Object Storage, AWS S3).
/// </summary>
internal sealed class S3FileStorage : IFileStorage
{
    // Ключи уникальны на каждую загрузку, поэтому файл можно кешировать «навсегда»
    private const string CacheControl = "public, max-age=31536000, immutable";

    private readonly IAmazonS3 _s3;
    private readonly S3StorageOptions _options;
    private readonly string _publicPrefix;

    public S3FileStorage(IAmazonS3 s3, IOptions<S3StorageOptions> options)
    {
        _s3 = s3;
        _options = options.Value;
        _publicPrefix = $"{_options.PublicBaseUrl.TrimEnd('/')}/{_options.Bucket}/";
    }

    public async Task<StoredFile> UploadAsync(FileUploadRequest request, CancellationToken ct = default)
    {
        ArgumentNullException.ThrowIfNull(request);
        var key = NormalizeKey(request.Key);

        var put = new PutObjectRequest
        {
            BucketName = _options.Bucket,
            Key = key,
            InputStream = request.Content,
            ContentType = request.ContentType,
            // Потоком владеет вызывающий код
            AutoCloseStream = false,
        };
        put.Headers.CacheControl = CacheControl;

        await _s3.PutObjectAsync(put, ct);

        var size = request.Content.CanSeek ? request.Content.Length : -1;
        return new StoredFile(key, GetPublicUrl(key), request.ContentType, size);
    }

    public async Task DeleteAsync(string key, CancellationToken ct = default)
    {
        // S3 отвечает 204 и на удаление несуществующего объекта
        await _s3.DeleteObjectAsync(_options.Bucket, NormalizeKey(key), ct);
    }

    public string GetPublicUrl(string key) =>
        _publicPrefix + string.Join('/', NormalizeKey(key).Split('/').Select(Uri.EscapeDataString));

    public bool TryGetKey(string? url, out string key)
    {
        key = string.Empty;
        if (string.IsNullOrWhiteSpace(url) || !url.StartsWith(_publicPrefix, StringComparison.OrdinalIgnoreCase))
        {
            return false;
        }

        key = Uri.UnescapeDataString(url[_publicPrefix.Length..]);
        return key.Length > 0;
    }

    private static string NormalizeKey(string key)
    {
        if (string.IsNullOrWhiteSpace(key))
        {
            throw new ArgumentException("Ключ файла не задан.", nameof(key));
        }

        var normalized = key.Replace('\\', '/').TrimStart('/');
        if (normalized.Split('/').Any(segment => segment is "" or "." or ".."))
        {
            throw new ArgumentException($"Недопустимый ключ файла: '{key}'.", nameof(key));
        }

        return normalized;
    }
}
