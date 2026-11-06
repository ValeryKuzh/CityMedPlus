namespace Booking.Contracts.Shifts.Requests;

/// <summary>Копирование смен одной недели на другую.</summary>
public record CopyWeekRequest
{
    /// <summary>Первый день недели-образца.</summary>
    public required DateOnly SourceWeekStart { get; init; }

    /// <summary>Первый день недели, куда копировать (сдвиг кратен 7 дням).</summary>
    public required DateOnly TargetWeekStart { get; init; }

    /// <summary>Только смены этого специалиста; null — все.</summary>
    public int? DoctorId { get; init; }
}
