using Catalog.Contracts.MedicalServices.Responses;

namespace Catalog.Contracts.PriceList;

/// <summary>Раздел прайс-листа: направление и его видимые услуги.</summary>
public record PriceListGroupResponse
{
    public required int DirectionId { get; init; }

    public required string Title { get; init; }

    public required string Slug { get; init; }

    /// <summary>Специальность врачей в Doctor API (направление и специальность — одно и то же).</summary>
    public int? SpecialtyId { get; init; }

    public IReadOnlyList<MedicalServiceResponse> Services { get; init; } = [];
}
