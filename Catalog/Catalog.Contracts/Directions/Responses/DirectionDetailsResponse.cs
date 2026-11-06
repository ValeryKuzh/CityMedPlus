using Catalog.Contracts.MedicalServices.Responses;

namespace Catalog.Contracts.Directions.Responses;

/// <summary>Страница направления: само направление и его услуги по порядку.</summary>
public record DirectionDetailsResponse : DirectionResponse
{
    public IReadOnlyList<MedicalServiceResponse> Services { get; init; } = [];
}
