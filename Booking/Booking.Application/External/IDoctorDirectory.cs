namespace Booking.Application.External;

/// <summary>Специалисты из Doctor API.</summary>
public interface IDoctorDirectory
{
    /// <summary>Специалисты, видимые на сайте, у которых выбрана эта специальность (направление).</summary>
    Task<IReadOnlyList<DoctorInfo>> GetBySpecialtyAsync(int specialtyId, CancellationToken cancellationToken = default);

    /// <summary>Специалист по идентификатору (в том числе скрытый с сайта); null — не найден.</summary>
    Task<DoctorInfo?> GetByIdAsync(int doctorId, CancellationToken cancellationToken = default);
}
