namespace Content.Contracts.News.Responses;

/// <summary>Страница публичного списка новостей.</summary>
public record NewsPageResponse
{
    public required IReadOnlyList<NewsListItemResponse> Items { get; init; }

    /// <summary>Всего опубликованных новостей.</summary>
    public required int Total { get; init; }

    public required int Page { get; init; }

    public required int PageSize { get; init; }
}
