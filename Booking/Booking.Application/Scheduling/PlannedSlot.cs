namespace Booking.Application.Scheduling;

/// <summary>Свободное время в конкретной смене.</summary>
/// <param name="IsRecommended">Встык к записи или краю смены — лучший вариант для плотного расписания.</param>
internal record PlannedSlot(int DoctorId, int ShiftId, string RoomTitle, string LocationId, DateTime StartAt, DateTime EndAt, bool IsRecommended);
