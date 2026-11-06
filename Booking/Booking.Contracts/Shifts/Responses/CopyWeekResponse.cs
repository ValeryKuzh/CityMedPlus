namespace Booking.Contracts.Shifts.Responses;

/// <summary>Итог копирования недели.</summary>
public record CopyWeekResponse
{
    public required int Created { get; init; }

    /// <summary>Сколько смен пропущено: специалист или кабинет в это время уже заняты.</summary>
    public required int Skipped { get; init; }
}
