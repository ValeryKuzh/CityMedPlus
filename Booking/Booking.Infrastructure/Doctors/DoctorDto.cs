namespace Booking.Infrastructure.Doctors;

/// <summary>Специалист из Doctor API (только нужные поля).</summary>
internal class DoctorDto
{
    public int Id { get; set; }

    public string Surname { get; set; } = "";

    public string Name { get; set; } = "";

    public string? Patronymic { get; set; }

    public string FullName => string.Join(' ', new[] { Surname, Name, Patronymic }.Where(part => !string.IsNullOrWhiteSpace(part)));
}
