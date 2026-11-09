namespace Booking.Contracts.Availability;

/// <summary>Грубая загрузка специалиста за день: без времени приёмов и без данных пациентов.</summary>
public enum DayLoad
{
    /// <summary>Смен нет (или смена уже закончилась).</summary>
    None,

    /// <summary>Свободного времени много.</summary>
    Free,

    /// <summary>Свободного времени мало.</summary>
    Few,

    /// <summary>Свободного времени (почти) нет.</summary>
    Busy,
}
