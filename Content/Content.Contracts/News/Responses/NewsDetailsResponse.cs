namespace Content.Contracts.News.Responses;

/// <summary>Страница новости на сайте.</summary>
public record NewsDetailsResponse : NewsListItemResponse
{
    public required string Body { get; init; }
}
