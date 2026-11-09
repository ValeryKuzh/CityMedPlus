namespace Content.Contracts.News.Responses;

/// <summary>Карточка новости в публичном списке.</summary>
public record NewsListItemResponse
{
    public required int Id { get; init; }

    public required string Title { get; init; }

    public required string Summary { get; init; }

    public string? CoverUrl { get; init; }

    /// <summary>Дата публикации, UTC.</summary>
    public required DateTime PublishedAt { get; init; }
}
