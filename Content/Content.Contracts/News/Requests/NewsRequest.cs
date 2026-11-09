using System.ComponentModel.DataAnnotations;

namespace Content.Contracts.News.Requests;

/// <summary>Создание и изменение новости.</summary>
public record NewsRequest
{
    [Required(AllowEmptyStrings = false), StringLength(200)]
    public string Title { get; init; } = "";

    /// <summary>Короткое описание для карточки.</summary>
    [StringLength(500)]
    public string? Summary { get; init; }

    /// <summary>
    /// Текст: абзацы разделены пустой строкой, строка с «## » — подзаголовок, строка с «- » — пункт списка.
    /// Только текст, без HTML.
    /// </summary>
    [StringLength(20000)]
    public string? Body { get; init; }

    /// <summary>false — черновик.</summary>
    public bool IsPublished { get; init; }

    /// <summary>Дата публикации; пусто при публикации — текущий момент.</summary>
    public DateTimeOffset? PublishedAt { get; init; }
}
