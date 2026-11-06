using Booking.Domain.Enums;

namespace Booking.Domain.Entities;

/// <summary>
/// Запись пациента на услугу к специалисту. Название услуги, длительность и ФИО специалиста
/// сохраняются на момент записи: их позже могут изменить в других сервисах.
/// </summary>
public class DbAppointment
{
    public int Id { get; set; }

    /// <summary>Смена, в которую попала запись; null — смену удалили после отмены записи.</summary>
    public int? ShiftId { get; set; }

    public DbShift? Shift { get; set; }

    public int DoctorId { get; set; }

    public string DoctorName { get; set; } = null!;

    /// <summary>Услуга в Catalog API.</summary>
    public int ServiceId { get; set; }

    public string ServiceTitle { get; set; } = null!;

    public int DurationMinutes { get; set; }

    /// <summary>Начало приёма по местному времени клиники.</summary>
    public DateTime StartAt { get; set; }

    public DateTime EndAt { get; set; }

    public string PatientName { get; set; } = null!;

    /// <summary>Телефон в виде +375XXXXXXXXX — по нему считаются лимиты записей.</summary>
    public string PatientPhone { get; set; } = null!;

    public string? Comment { get; set; }

    public DbAppointmentStatus Status { get; set; }

    public DbAppointmentSource Source { get; set; }

    /// <summary>IP-адрес, с которого записались на сайте, — для ограничения накруток.</summary>
    public string? ClientIp { get; set; }

    /// <summary>Когда создана (UTC).</summary>
    public DateTime CreatedAt { get; set; }

    public DateTime? ConfirmedAt { get; set; }

    public DateTime? CancelledAt { get; set; }

    public string? CancelReason { get; set; }
}
