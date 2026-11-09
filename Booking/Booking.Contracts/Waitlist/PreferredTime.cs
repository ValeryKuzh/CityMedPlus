namespace Booking.Contracts.Waitlist;

/// <summary>Удобная пациенту часть дня.</summary>
public enum PreferredTime
{
    Any = 0,

    /// <summary>До 12:00.</summary>
    Morning = 1,

    /// <summary>С 12:00 до 17:00.</summary>
    Day = 2,

    /// <summary>С 17:00.</summary>
    Evening = 3,
}
