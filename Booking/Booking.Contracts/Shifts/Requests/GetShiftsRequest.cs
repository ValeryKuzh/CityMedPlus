namespace Booking.Contracts.Shifts.Requests;

/// <summary>Смены за период (не длиннее 62 дней).</summary>
public record GetShiftsRequest
{
    public required DateOnly From { get; init; }

    public required DateOnly To { get; init; }

    public int? DoctorId { get; init; }

    public int? RoomId { get; init; }
}
