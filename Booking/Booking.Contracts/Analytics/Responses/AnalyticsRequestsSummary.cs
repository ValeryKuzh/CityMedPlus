namespace Booking.Contracts.Analytics.Responses;

/// <summary>Заявки с сайта.</summary>
public record AnalyticsRequestsSummary
{
    /// <summary>Создано за период.</summary>
    public required int Received { get; init; }

    /// <summary>Новые заявки, ждущие звонка, на сейчас (за всё время).</summary>
    public required int WaitingCallback { get; init; }

    /// <summary>Заявки в брони на сейчас (за всё время).</summary>
    public required int InReserve { get; init; }

    /// <summary>Созданные за период и закончившиеся записью.</summary>
    public required int Booked { get; init; }

    /// <summary>Созданные за период и закрытые без записи.</summary>
    public required int Closed { get; init; }

    /// <summary>Сколько целых часов ждёт самая давняя новая заявка; null — новых нет.</summary>
    public required int? OldestWaitingHours { get; init; }
}
