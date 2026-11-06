namespace Booking.Contracts.Rooms.Responses;

/// <summary>Итог смены закреплённого кабинета.</summary>
public record DoctorRoomChangeResponse
{
    public required DoctorRoomResponse Assignment { get; init; }

    /// <summary>Сколько будущих смен перенесено в новый кабинет.</summary>
    public required int MovedShifts { get; init; }

    /// <summary>Дни (дд.мм), где новый кабинет в это время занят, — смены остались в прежнем кабинете.</summary>
    public required IReadOnlyList<string> SkippedDays { get; init; }
}
