namespace Content.Contracts.News.Responses;

/// <summary>Обложка новости после загрузки.</summary>
public record NewsCoverResponse
{
    public required string CoverUrl { get; init; }
}
