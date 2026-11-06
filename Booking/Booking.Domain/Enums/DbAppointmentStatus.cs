namespace Booking.Domain.Enums;

/// <summary>Статус записи. Значения хранятся числом: на Cancelled (2) завязано ограничение БД.</summary>
public enum DbAppointmentStatus
{
    /// <summary>Пациент записался, менеджер ещё не перезвонил.</summary>
    Pending = 0,

    /// <summary>Менеджер созвонился и подтвердил запись.</summary>
    Confirmed = 1,

    /// <summary>Запись отменена — время свободно.</summary>
    Cancelled = 2,
}
