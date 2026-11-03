using System.Collections.Immutable;
using Doctor.Contracts.DTOs.Requests.Doctor;
using Doctor.Contracts.DTOs.Responses.Doctor;
using Doctor.Contracts.DTOs.Responses.Specialty;
using Doctor.Domain.Entities;
using Doctor.Service.Interfaces;
using Doctor.Service.Specifications.Doctor;
using Shared.Extensions.Enums;
using Shared.Persistence;

namespace Doctor.Service.Services;

internal class DoctorService : IDoctorService
{
    private readonly IRepository<DbDoctor> _doctorRepository;

    public DoctorService(IRepository<DbDoctor> repository)
    {
        _doctorRepository = repository;
    }
    
    public async Task<IReadOnlyList<DoctorSummaryResponse>> GetDoctorsSummariesAsync(CancellationToken cancellationToken = default)
    {
        #region Возвращение результата

        var spec = new BaseSpecification<DbDoctor>();

        return await _doctorRepository.FindCollectionAsync(
            spec,
            d => new DoctorSummaryResponse
            {
                Id = d.Id,
                Surname = d.Surname,
                Name = d.Name,
                Patronymic =  d.Patronymic,
                Position = d.Position,
            },
            cancellationToken
        );
        
        #endregion
    }

    public async Task<DoctorDetailsResponse?> GetDoctorDetailsByIdAsync(int id, CancellationToken cancellationToken = default)
    {
        var doctorByIdSpec = new DoctorByIdSpecification(id);
        
        var doctorDto = await _doctorRepository.FindAsync(
            doctorByIdSpec,
            d => new DoctorDetailsResponse
            {
                Id = d.Id,
                Surname = d.Surname,
                Name = d.Name,
                Patronymic = d.Patronymic,
                Position = d.Position,
                Qualification = d.Qualification.GetDescription(),
                ExperienceYears = d.ExperienceYears,
                Description = d.Description,
                Specialties = d.Specialties.Select(s => new SpecialtyResponse
                {
                    Id = s.Specialty.Id,
                    Name = s.Specialty.Title
                }).ToList()
            },
            cancellationToken
        );

        return doctorDto ?? throw new KeyNotFoundException($"Врач с ID {id} не найден.");
    }

    public Task<int> CreateAsync(CreateDoctorRequest request, CancellationToken cancellationToken = default)
    {
        throw new NotImplementedException();
    }

    public Task UpdateAsync(UpdateDoctorRequest request, CancellationToken cancellationToken = default)
    {
        throw new NotImplementedException();
    }

    public Task DeleteAsync(Guid id, CancellationToken cancellationToken = default)
    {
        throw new NotImplementedException();
    }
}