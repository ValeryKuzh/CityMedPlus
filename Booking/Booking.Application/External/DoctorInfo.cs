namespace Booking.Application.External;

/// <summary>Специалист из Doctor API.</summary>
/// <param name="Id">Идентификатор.</param>
/// <param name="FullName">ФИО.</param>
public record DoctorInfo(int Id, string FullName);
