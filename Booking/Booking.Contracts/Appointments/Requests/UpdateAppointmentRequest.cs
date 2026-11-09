using System.ComponentModel.DataAnnotations;

namespace Booking.Contracts.Appointments.Requests;

/// <summary>Правка записи менеджером: другое время или специалист, контакты пациента.</summary>
public record UpdateAppointmentRequest
{
    [Range(1, int.MaxValue)]
    public required int DoctorId { get; init; }

    /// <summary>Начало: любое свободное время в смене с шагом 5 минут.</summary>
    public required DateTime StartAt { get; init; }

    [Required(AllowEmptyStrings = false), StringLength(100)]
    public required string PatientName { get; init; }

    [Required(AllowEmptyStrings = false), StringLength(30)]
    public required string Phone { get; init; }

    [StringLength(500)]
    public string? Comment { get; init; }
}
