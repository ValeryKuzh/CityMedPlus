namespace Booking.Application.Common;

/// <summary>Текущее время клиники (местное время из настроек, а не сервера).</summary>
public interface IClinicClock
{
    /// <summary>Сейчас по местному времени клиники.</summary>
    DateTime Now { get; }

    /// <summary>Сегодня по местному времени клиники.</summary>
    DateOnly Today { get; }

    /// <summary>Сейчас в UTC — для отметок времени создания.</summary>
    DateTime UtcNow { get; }

    /// <summary>Переводит момент времени из UTC в местное время клиники.</summary>
    DateTime ToLocal(DateTime utc);
}
