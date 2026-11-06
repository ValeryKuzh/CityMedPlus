namespace Booking.Application.Scheduling;

/// <summary>Время начала приёма внутри смены.</summary>
/// <param name="Start">Начало.</param>
/// <param name="IsRecommended">
/// Приём встык к записи или краю смены: занимает время без зазоров, расписание остаётся плотным.
/// Такие варианты предлагаем пациенту первыми.
/// </param>
internal record PlannedStart(DateTime Start, bool IsRecommended);
