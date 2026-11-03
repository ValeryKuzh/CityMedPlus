using Doctor.Contracts.Specialties.Responses;

namespace Doctor.Contracts.Doctors.Responses;

/// <summary>Подробная информация о враче.</summary>
public record DoctorDetailsResponse : DoctorSummaryResponse
{
    /// <summary>Квалификационная категория (текстом, для отображения), например "Врач высшей категории".</summary>
    public required string Qualification { get; init; }

    /// <summary>Квалификационная категория (кодом, для форм редактирования).</summary>
    public required Qualification QualificationCode { get; init; }

    /// <summary>Год начала практики.</summary>
    public required int CareerStartYear { get; init; }

    /// <summary>Стаж в полных годах на текущий год.</summary>
    public required int ExperienceYears { get; init; }

    /// <summary>Дата рождения.</summary>
    public required DateOnly DateOfBirth { get; init; }

    /// <summary>Описание / биография.</summary>
    public string? Description { get; init; }

    /// <summary>Работает ли врач в клинике.</summary>
    public required bool IsActive { get; init; }

    /// <summary>Специальности врача (по алфавиту).</summary>
    public IReadOnlyList<SpecialtyResponse> Specialties { get; init; } = [];
}
