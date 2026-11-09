namespace Content.Domain.Entities;

/// <summary>
/// Новость клиники: акции, новые специалисты, полезные статьи.
/// </summary>
public class DbNewsArticle
{
    public int Id { get; set; }

    public string Title { get; set; } = null!;

    /// <summary>Короткое описание для карточки в списке.</summary>
    public string Summary { get; set; } = "";

    /// <summary>
    /// Текст статьи в простом формате: абзацы разделены пустой строкой,
    /// строка с «## » — подзаголовок, строка с «- » — пункт списка. HTML не используется.
    /// </summary>
    public string Body { get; set; } = "";

    /// <summary>Ключ обложки в файловом хранилище (<c>news/{id}/…</c>); null — без обложки.</summary>
    public string? CoverKey { get; set; }

    /// <summary>Публичная ссылка на обложку; null — без обложки.</summary>
    public string? CoverUrl { get; set; }

    /// <summary>false — черновик, на сайте не виден.</summary>
    public bool IsPublished { get; set; }

    /// <summary>Дата публикации (UTC). Новость видна на сайте, когда она опубликована и дата уже наступила.</summary>
    public DateTime? PublishedAtUtc { get; set; }

    public DateTime CreatedAtUtc { get; set; }

    public DateTime UpdatedAtUtc { get; set; }
}
