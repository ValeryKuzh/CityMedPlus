using Doctor.Application.Specialties.Interfaces;
using Doctor.Application.Specialties.Specifications;
using Doctor.Contracts.Specialties.Requests;
using Doctor.Contracts.Specialties.Responses;
using Doctor.Domain.Entities;
using Shared.Application.Exceptions;
using Shared.Application.Validation;
using Shared.Extensions.Strings;
using Shared.Persistence;

namespace Doctor.Application.Specialties.Services;

/// <inheritdoc />
internal class SpecialtyService : ISpecialtyService
{
    private readonly IRepository<DbSpecialty> _specialtyRepository;

    public SpecialtyService(IRepository<DbSpecialty> specialtyRepository)
    {
        _specialtyRepository = specialtyRepository;
    }

    /// <inheritdoc />
    public Task<IReadOnlyList<SpecialtyResponse>> GetAllAsync(CancellationToken cancellationToken = default) =>
        _specialtyRepository.FindCollectionAsync(
            new AllSpecialtiesSpecification(),
            s => new SpecialtyResponse
            {
                Id = s.Id,
                Name = s.Title,
                Description = s.Description,
            },
            cancellationToken);

    /// <inheritdoc />
    public async Task<SpecialtyResponse> GetByIdAsync(int id, CancellationToken cancellationToken = default) =>
        await _specialtyRepository.FindAsync(
            new SpecialtyByIdSpecification(id),
            s => new SpecialtyResponse
            {
                Id = s.Id,
                Name = s.Title,
                Description = s.Description,
            },
            cancellationToken)
        ?? throw NotFoundException.For("специальность", id);

    /// <inheritdoc />
    public async Task<int> CreateAsync(SpecialtyRequest request, CancellationToken cancellationToken = default)
    {
        var name = Guard.NotBlank(request.Name, "name");
        await EnsureNameIsFreeAsync(name, exceptId: null, cancellationToken);

        var specialty = new DbSpecialty
        {
            Title = name,
            Description = request.Description.TrimToNull(),
        };

        await _specialtyRepository.AddAsync(specialty, cancellationToken);
        await _specialtyRepository.SaveChangesAsync(cancellationToken);

        return specialty.Id;
    }

    /// <inheritdoc />
    public async Task UpdateAsync(int id, SpecialtyRequest request, CancellationToken cancellationToken = default)
    {
        var specialty = await _specialtyRepository.GetAsync(new SpecialtyByIdSpecification(id, forUpdate: true), cancellationToken)
                        ?? throw NotFoundException.For("специальность", id);

        var name = Guard.NotBlank(request.Name, "name");
        await EnsureNameIsFreeAsync(name, exceptId: id, cancellationToken);

        specialty.Title = name;
        specialty.Description = request.Description.TrimToNull();

        await _specialtyRepository.SaveChangesAsync(cancellationToken);
    }

    /// <inheritdoc />
    public async Task DeleteAsync(int id, CancellationToken cancellationToken = default)
    {
        var specialty = await _specialtyRepository.GetAsync(new SpecialtyByIdSpecification(id, forUpdate: true), cancellationToken)
                        ?? throw NotFoundException.For("специальность", id);

        if (await _specialtyRepository.AnyAsync(new SpecialtyInUseSpecification(id), cancellationToken))
        {
            throw new ConflictException(
                $"Специальность «{specialty.Title}» назначена врачам. Сначала уберите её у врачей.");
        }

        _specialtyRepository.Remove(specialty);
        await _specialtyRepository.SaveChangesAsync(cancellationToken);
    }

    private async Task EnsureNameIsFreeAsync(string name, int? exceptId, CancellationToken cancellationToken)
    {
        if (await _specialtyRepository.AnyAsync(new SpecialtyNameTakenSpecification(name, exceptId), cancellationToken))
        {
            throw new ConflictException($"Специальность «{name}» уже существует.");
        }
    }
}
