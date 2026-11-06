using System.ComponentModel.DataAnnotations;

namespace Booking.Contracts.Appointments.Requests;

/// <summary>Отмена записи.</summary>
public record CancelAppointmentRequest
{
    [StringLength(300)]
    public string? Reason { get; init; }
}
