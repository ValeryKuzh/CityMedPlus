namespace Catalog.Contracts.Directions.Responses;

/// <summary>Направление — карточка в каталоге.</summary>
public record DirectionResponse
{
    public required int Id { get; init; }

    public required string Title { get; init; }

    /// <summary>Адрес страницы на сайте: /services/{slug}.</summary>
    public required string Slug { get; init; }

    public string? Description { get; init; }

    /// <summary>Специальность врачей в Doctor API (null — без врачей, например «Анализы»).</summary>
    public int? SpecialtyId { get; init; }

    public required int SortOrder { get; init; }

    public required bool IsActive { get; init; }

    /// <summary>Сколько услуг видно на сайте.</summary>
    public required int ServicesCount { get; init; }

    /// <summary>Минимальная цена среди видимых услуг — «от N руб.» на карточке; null, если услуг нет.</summary>
    public decimal? MinPrice { get; init; }
}
