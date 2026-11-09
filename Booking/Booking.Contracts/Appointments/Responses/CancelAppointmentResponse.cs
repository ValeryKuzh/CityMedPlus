using Booking.Contracts.Waitlist.Responses;

namespace Booking.Contracts.Appointments.Responses;

/// <summary>Отменённая запись и заявки, которым подходит освободившееся время.</summary>
public record CancelAppointmentResponse
{
    public required AppointmentResponse Appointment { get; init; }

    public IReadOnlyList<WaitlistEntryResponse> WaitlistMatches { get; init; } = [];
}
