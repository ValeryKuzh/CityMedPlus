namespace Content.Contracts.News.Requests;

/// <summary>Фильтр списка новостей в админке.</summary>
public record GetManagedNewsRequest
{
    /// <summary>all (по умолчанию), published или draft.</summary>
    public NewsStatusFilter Status { get; init; } = NewsStatusFilter.All;
}
