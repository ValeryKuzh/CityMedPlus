using System.ComponentModel.DataAnnotations;

namespace Doctor.Contracts.Doctors.Requests;

/// <summary>
/// Общие поля запросов создания и изменения врача.
/// Проверки формата (длина, диапазоны) выполняет ASP.NET Core до вызова сервиса,
/// бизнес-проверки (существование специальностей, согласованность дат) — сервис.
/// </summary>
public abstract record DoctorRequestBase
{
    /// <summary>Фамилия.</summary>
    [Required(AllowEmptyStrings = false), StringLength(50)]
    public required string Surname { get; init; }

    /// <summary>Имя.</summary>
    [Required(AllowEmptyStrings = false), StringLength(50)]
    public required string Name { get; init; }

    /// <summary>Отчество (необязательно).</summary>
    [StringLength(50)]
    public string? Patronymic { get; init; }

    /// <summary>Дата рождения в формате ГГГГ-ММ-ДД.</summary>
    public required DateOnly DateOfBirth { get; init; }

    /// <summary>Должность.</summary>
    [Required(AllowEmptyStrings = false), StringLength(100)]
    public required string Position { get; init; }

    /// <summary>Квалификационная категория.</summary>
    [EnumDataType(typeof(Qualification))]
    public Qualification Qualification { get; init; } = Qualification.None;

    /// <summary>Год начала врачебной практики.</summary>
    [Range(1950, 2100)]
    public required int CareerStartYear { get; init; }

    /// <summary>Описание / биография.</summary>
    [StringLength(2000)]
    public string? Description { get; init; }

    /// <summary>Ссылка на фотографию (http/https).</summary>
    [Url, StringLength(500)]
    public string? PhotoUrl { get; init; }

    /// <summary>Идентификаторы специальностей врача.</summary>
    public IReadOnlyList<int> SpecialtyIds { get; init; } = [];
}
