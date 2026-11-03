using System.ComponentModel.DataAnnotations;

namespace Doctor.Contracts.Doctors.Requests;

/// <summary>Фильтры каталога врачей (параметры строки запроса).</summary>
public record GetDoctorsRequest
{
    /// <summary>Только врачи с этой специальностью.</summary>
    [Range(1, int.MaxValue)]
    public int? SpecialtyId { get; init; }

    /// <summary>Поиск по фамилии, имени, отчеству или должности (без учёта регистра).</summary>
    [StringLength(100)]
    public string? Search { get; init; }

    /// <summary>Включать неактивных врачей (для администрирования). По умолчанию — нет.</summary>
    public bool IncludeInactive { get; init; }
}
