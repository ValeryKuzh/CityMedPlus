namespace Doctor.Domain.Entities;

public class DbDoctorSpecialtyM2M
{
    public int DoctorId { get; set; }
    public DbDoctor Doctor { get; set; }
    
    public int SpecialtyId { get; set; }
    public DbSpecialty Specialty { get; set; }
}