using Doctor.Domain.Enums;

namespace Doctor.Domain.Entities;

public class DbDoctor
{
    public int Id  { get; set; }
    
    public string Surname { get; set; } = null!;
    public string Name { get; set; } = null!;
    public string Patronymic { get; set; } = null!;
    
    public DateTime DateOfBirth { get; set; }

    public string Position { get; set; } = null!;
    public DbQualification Qualification { get; set; }
    public int ExperienceYears { get; set; }
    public string Description { get; set; } = null!;
    
    public bool IsActive { get; set; } = true;

    public ICollection<DbDoctorSpecialtyM2M> Specialties { get; set; }  = new List<DbDoctorSpecialtyM2M>();
}