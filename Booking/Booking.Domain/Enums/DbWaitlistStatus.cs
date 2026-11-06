namespace Booking.Domain.Enums;

/// <summary>Статус заявки в листе ожидания.</summary>
public enum DbWaitlistStatus
{
    /// <summary>Ждёт свободного времени.</summary>
    Active = 0,

    /// <summary>Пациента записали.</summary>
    Booked = 1,

    /// <summary>Заявка закрыта без записи (передумал, не дозвонились).</summary>
    Cancelled = 2,
}
