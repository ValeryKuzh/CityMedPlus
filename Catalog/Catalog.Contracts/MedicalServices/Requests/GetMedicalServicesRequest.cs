using System.ComponentModel.DataAnnotations;

namespace Catalog.Contracts.MedicalServices.Requests;

/// <summary>Фильтр списка услуг.</summary>
public record GetMedicalServicesRequest
{
    /// <summary>Только услуги этого направления.</summary>
    [Range(1, int.MaxValue)]
    public int? DirectionId { get; init; }

    /// <summary>Поиск по названию услуги или направления (без учёта регистра).</summary>
    [StringLength(100)]
    public string? Search { get; init; }

    /// <summary>Включать скрытые услуги и услуги скрытых направлений (для администрирования).</summary>
    public bool IncludeInactive { get; init; }
}
