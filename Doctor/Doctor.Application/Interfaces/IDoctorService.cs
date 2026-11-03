using Doctor.Contracts.DTOs.Requests.Doctor;
using Doctor.Contracts.DTOs.Responses.Doctor;

namespace Doctor.Service.Interfaces;

public interface IDoctorService
{
    /// <summary>
    /// Возвращает список докторов с базовой информацией
    /// </summary>
    Task<IReadOnlyList<DoctorSummaryResponse>> GetDoctorsSummariesAsync(CancellationToken cancellationToken = default);
    
    /// <summary>
    /// Возвращает полную информацию о докторе
    /// </summary>
    Task<DoctorDetailsResponse?> GetDoctorDetailsByIdAsync(int id, CancellationToken cancellationToken = default);
    
    Task<int> CreateAsync(CreateDoctorRequest request, CancellationToken cancellationToken = default);
    
    Task UpdateAsync(UpdateDoctorRequest request, CancellationToken cancellationToken = default);
    
    Task DeleteAsync(Guid id, CancellationToken cancellationToken = default);
}   