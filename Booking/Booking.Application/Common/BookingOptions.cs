namespace Booking.Application.Common;

/// <summary>
/// Правила записи (секция "Booking" в appsettings).
/// </summary>
public class BookingOptions
{
    public const string SectionName = "Booking";

    /// <summary>Часовой пояс клиники: всё время в расписании — местное.</summary>
    public string TimeZone { get; set; } = "Europe/Minsk";

    /// <summary>
    /// Шаг «круглого» времени для пациентов. Помимо него предлагается время встык к записям
    /// с шагом, равным длительности услуги (см. SlotPlanner).
    /// </summary>
    public int SlotStepMinutes { get; set; } = 30;

    /// <summary>
    /// Самый короткий промежуток между приёмами, который ещё можно заполнить.
    /// Время, после которого остался бы промежуток короче, пациентам не предлагается —
    /// так расписание остаётся плотным, без «огрызков».
    /// </summary>
    public int MinGapMinutes { get; set; } = 15;

    /// <summary>Не раньше чем через столько минут от текущего момента.</summary>
    public int MinLeadMinutes { get; set; } = 60;

    /// <summary>На сколько дней вперёд менеджер может записать пациента.</summary>
    public int HorizonDays { get; set; } = 30;

    /// <summary>Сколько активных заявок может быть у одного номера.</summary>
    public int MaxWaitlistEntriesPerPhone { get; set; } = 3;

    /// <summary>На сколько дней вперёд можно оставить заявку.</summary>
    public int WaitlistMaxDays { get; set; } = 60;
}
