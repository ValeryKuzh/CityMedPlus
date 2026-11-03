using System.ComponentModel.DataAnnotations;

namespace Doctor.Contracts.Specialties.Requests;

/// <summary>Данные для создания или изменения специальности.</summary>
public record SpecialtyRequest
{
    /// <summary>Название (уникальное, без учёта регистра).</summary>
    [Required(AllowEmptyStrings = false), StringLength(150)]
    public required string Name { get; init; }

    /// <summary>Описание.</summary>
    [StringLength(2000)]
    public string? Description { get; init; }
}
