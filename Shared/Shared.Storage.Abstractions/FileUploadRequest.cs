namespace Shared.Storage;

/// <summary>
/// Файл для загрузки в хранилище.
/// </summary>
public record FileUploadRequest
{
    /// <summary>Содержимое файла. Поток не закрывается хранилищем — им владеет вызывающий код.</summary>
    public required Stream Content { get; init; }

    /// <summary>
    /// Ключ (путь) в хранилище, например <c>doctors/12/0193….webp</c>.
    /// Уникальный ключ на каждую загрузку избавляет от проблем с кешем браузера и CDN.
    /// </summary>
    public required string Key { get; init; }

    /// <summary>MIME-тип, например <c>image/jpeg</c>; хранилище отдаёт его в Content-Type.</summary>
    public required string ContentType { get; init; }
}
