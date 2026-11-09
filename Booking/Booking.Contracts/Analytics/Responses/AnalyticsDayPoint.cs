namespace Booking.Contracts.Analytics.Responses;

/// <summary>Один день периода.</summary>
public record AnalyticsDayPoint
{
    public required DateOnly Date { get; init; }

    /// <summary>Заявки, созданные в этот день.</summary>
    public required int Requests { get; init; }

    /// <summary>Действующие записи, начавшиеся в этот день.</summary>
    public required int Appointments { get; init; }
}
