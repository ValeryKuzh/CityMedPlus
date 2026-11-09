using Booking.Domain.Enums;

namespace Booking.Domain.Entities;

/// <summary>
/// Заявка пациента: он оставил телефон и пожелания по датам и времени. Администратор перезванивает,
/// согласует запись или оставляет пациента в брони, пока не освободится подходящее время.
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

    public DbPreferredTime PreferredTime { get; set; }

    public string PatientName { get; set; } = null!;

    public string PatientPhone { get; set; } = null!;

    public string? Comment { get; set; }

    public DbWaitlistStatus Status { get; set; }

    public string? ClientIp { get; set; }

    /// <summary>Когда создана (UTC).</summary>
    public DateTime CreatedAt { get; set; }

    /// <summary>Запись, которую оформили по этой заявке.</summary>
    public int? AppointmentId { get; set; }
}
