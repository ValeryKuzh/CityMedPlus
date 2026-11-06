namespace Booking.Contracts.Waitlist;

/// <summary>Статус заявки в листе ожидания.</summary>
public enum WaitlistStatus
{
    /// <summary>Ждёт свободного времени.</summary>
    Active = 0,

    /// <summary>Пациента записали.</summary>
    Booked = 1,

    /// <summary>Закрыта без записи.</summary>
    Cancelled = 2,
}
