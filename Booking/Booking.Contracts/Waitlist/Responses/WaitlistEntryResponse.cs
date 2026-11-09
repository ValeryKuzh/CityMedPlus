using Booking.Contracts.Slots.Responses;

namespace Booking.Contracts.Waitlist.Responses;

/// <summary>Заявка с сайта и подходящее ей свободное время.</summary>
public record WaitlistEntryResponse
{
    public required int Id { get; init; }

    public required int ServiceId { get; init; }

    public required string ServiceTitle { get; init; }

    public int? DoctorId { get; init; }

    public string? DoctorName { get; init; }

    public required DateOnly DateFrom { get; init; }

    public required DateOnly DateTo { get; init; }

    public required PreferredTime PreferredTime { get; init; }

    public required string PatientName { get; init; }

    public required string PatientPhone { get; init; }

    public string? Comment { get; init; }

    public required WaitlistStatus Status { get; init; }

    /// <summary>Когда создана (UTC).</summary>
    public required DateTime CreatedAt { get; init; }

    public int? AppointmentId { get; init; }

    /// <summary>Приём, на который записана заявка (есть, пока запись существует, даже отменённая).</summary>
    public WaitlistAppointmentResponse? Appointment { get; init; }

    /// <summary>Ближайшее свободное время, которое подходит заявке (у новых заявок и брони).</summary>
    public IReadOnlyList<SlotResponse> Matches { get; init; } = [];
}
