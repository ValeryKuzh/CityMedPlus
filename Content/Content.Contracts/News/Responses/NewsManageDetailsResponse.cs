namespace Content.Contracts.News.Responses;

/// <summary>Новость для редактирования в админке.</summary>
public record NewsManageDetailsResponse : NewsManageItemResponse
{
    public required string Body { get; init; }
}
