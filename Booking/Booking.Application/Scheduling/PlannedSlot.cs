namespace Booking.Application.Scheduling;

/// <summary>Свободное время в конкретной смене.</summary>
internal record PlannedSlot(int DoctorId, int ShiftId, string RoomTitle, string LocationId, DateTime StartAt, DateTime EndAt);
