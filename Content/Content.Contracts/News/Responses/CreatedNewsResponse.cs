namespace Content.Contracts.News.Responses;

/// <summary>Идентификатор созданной новости.</summary>
public record CreatedNewsResponse
{
    public required int Id { get; init; }
}
