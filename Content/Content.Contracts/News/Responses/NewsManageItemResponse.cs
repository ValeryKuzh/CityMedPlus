namespace Content.Contracts.News.Responses;

/// <summary>Строка списка новостей в админке.</summary>
public record NewsManageItemResponse
{
    public required int Id { get; init; }

    public required string Title { get; init; }

    public required string Summary { get; init; }

    public string? CoverUrl { get; init; }

    public required bool IsPublished { get; init; }

    /// <summary>Дата публикации, UTC; null у черновика без даты.</summary>
    public DateTime? PublishedAt { get; init; }

    public required DateTime UpdatedAt { get; init; }
}
