namespace Booking.Contracts.Availability;

/// <summary>Примерная загрузка специалиста в один день.</summary>
public record DayAvailabilityResponse
{
    /// <summary>День.</summary>
    public required DateOnly Date { get; init; }

    /// <summary>Загрузка: свободно / мало / занято / нет приёма.</summary>
    public required DayLoad Load { get; init; }
}
