using Booking.Domain.Enums;

namespace Booking.Domain.Entities;

/// <summary>
/// Заявка в лист ожидания: пациент ждёт, что на услугу освободится время в нужные даты.
/// </summary>
public class DbWaitlistEntry
{
    public int Id { get; set; }

    public int ServiceId { get; set; }

    public string ServiceTitle { get; set; } = null!;

    /// <summary>Конкретный специалист; null — подойдёт любой.</summary>
    public int? DoctorId { get; set; }

    public string? DoctorName { get; set; }

    public DateOnly DateFrom { get; set; }

    public DateOnly DateTo { get; set; }

    public string PatientName { get; set; } = null!;

    public string PatientPhone { get; set; } = null!;

    public string? Comment { get; set; }

    public DbWaitlistStatus Status { get; set; }

    public string? ClientIp { get; set; }

    /// <summary>Когда создана (UTC).</summary>
    public DateTime CreatedAt { get; set; }

    /// <summary>Запись, на которую пациента перевели из листа ожидания.</summary>
    public int? AppointmentId { get; set; }
}
