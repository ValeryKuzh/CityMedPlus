namespace Catalog.Contracts.Directions.Requests;

/// <summary>Фильтр списка направлений.</summary>
public record GetDirectionsRequest
{
    /// <summary>Включать скрытые направления и услуги (для администрирования). По умолчанию — нет.</summary>
    public bool IncludeInactive { get; init; }
}
