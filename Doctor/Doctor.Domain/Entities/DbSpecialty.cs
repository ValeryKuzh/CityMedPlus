namespace Doctor.Domain.Entities;

public class DbSpecialty
{
    public int Id { get; set; }

    /// <summary>Название (уникальное).</summary>
    public string Title { get; set; } = null!;

    public string? Description { get; set; }

    public ICollection<DbDoctorSpecialtyM2M> Doctors { get; set; } = new List<DbDoctorSpecialtyM2M>();
}
