using Doctor.Domain.Enums;

namespace Doctor.Domain.Entities;

public class DbDoctor
{
    public int Id { get; set; }

    public string Surname { get; set; } = null!;
    public string Name { get; set; } = null!;
    /// <summary>Отчество (может отсутствовать).</summary>
    public string? Patronymic { get; set; }

    public DateOnly DateOfBirth { get; set; }

    public string Position { get; set; } = null!;
    public DbQualification Qualification { get; set; }

    /// <summary>
    /// Год начала врачебной практики.
    /// </summary>
    public int CareerStartYear { get; set; }

    public string? Description { get; set; }

    /// <summary>Ссылка на фотографию.</summary>
    public string? PhotoUrl { get; set; }

    /// <summary>
    /// Работает ли врач в клинике. Неактивные врачи не показываются в каталоге;
    /// удаление врача через API лишь снимает этот флаг (история сохраняется).
    /// </summary>
    public bool IsActive { get; set; } = true;

    public ICollection<DbDoctorSpecialtyM2M> Specialties { get; set; } = new List<DbDoctorSpecialtyM2M>();
}
