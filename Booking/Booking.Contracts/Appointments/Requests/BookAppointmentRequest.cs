using System.ComponentModel.DataAnnotations;

namespace Booking.Contracts.Appointments.Requests;

/// <summary>Запись пациента с сайта.</summary>
public record BookAppointmentRequest
{
    [Range(1, int.MaxValue)]
    public required int ServiceId { get; init; }

    [Range(1, int.MaxValue)]
    public required int DoctorId { get; init; }

    /// <summary>Начало — одно из времён, которые вернул GET /api/slots.</summary>
    public required DateTime StartAt { get; init; }

    [Required(AllowEmptyStrings = false), StringLength(100)]
    public required string PatientName { get; init; }

    /// <summary>Белорусский номер в любом привычном виде: +375 29 …, 8 029 …</summary>
    [Required(AllowEmptyStrings = false), StringLength(30)]
    public required string Phone { get; init; }

    [StringLength(500)]
    public string? Comment { get; init; }

    /// <summary>Поле-ловушка для ботов: на сайте скрыто, человек его не заполняет.</summary>
    [StringLength(200)]
    public string? Website { get; init; }
}
