namespace Shared.Storage;

/// <summary>
/// Настройки S3-хранилища (секция <c>Storage</c> в appsettings или переменные <c>Storage__*</c>).
/// </summary>
public class S3StorageOptions
{
    public const string SectionName = "Storage";

    /// <summary>
    /// Адрес S3 API, по которому ходит сервис, например <c>http://minio:9000</c> внутри docker
    /// или <c>https://storage.yandexcloud.net</c>.
    /// </summary>
    public string ServiceUrl { get; set; } = string.Empty;

    /// <summary>
    /// Адрес, по которому файлы открывают браузеры, например <c>http://localhost:9000</c>
    /// в разработке или <c>https://citymedplus.by/media</c> за nginx.
    /// Публичная ссылка: <c>{PublicBaseUrl}/{Bucket}/{key}</c>.
    /// </summary>
    public string PublicBaseUrl { get; set; } = string.Empty;

    /// <summary>Бакет, в котором лежат файлы.</summary>
    public string Bucket { get; set; } = string.Empty;

    /// <summary>Ключ доступа (Access Key).</summary>
    public string AccessKey { get; set; } = string.Empty;

    /// <summary>Секретный ключ (Secret Key).</summary>
    public string SecretKey { get; set; } = string.Empty;

    /// <summary>Регион; MinIO принимает любой, у облачных провайдеров — свой (Yandex: ru-central1).</summary>
    public string Region { get; set; } = "us-east-1";

    /// <summary>
    /// Адреса вида <c>{host}/{bucket}/{key}</c> вместо <c>{bucket}.{host}/{key}</c>.
    /// Для MinIO и Yandex — true.
    /// </summary>
    public bool ForcePathStyle { get; set; } = true;

    /// <summary>
    /// При старте создать бакет, если его нет, и открыть файлы на публичное чтение.
    /// Удобно в разработке; в продакшене бакет обычно готовят заранее с отдельными правами.
    /// </summary>
    public bool InitializeBucket { get; set; }
}
