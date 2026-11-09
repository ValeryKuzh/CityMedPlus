using Doctor.Application.Doctors.Interfaces;
using Doctor.Application.Doctors.Mappings;
using Doctor.Application.Doctors.Specifications;
using Doctor.Application.Specialties.Specifications;
using Doctor.Contracts.Doctors.Requests;
using Doctor.Contracts.Doctors.Responses;
using Doctor.Contracts.Specialties.Responses;
using Doctor.Domain.Entities;
using Shared.Application.Exceptions;
using Shared.Extensions.Enums;
using Shared.Persistence;
using Shared.Extensions.Strings;

namespace Doctor.Application.Doctors.Services;

/// <inheritdoc />
internal class DoctorService : IDoctorService
{
    private const int MinDoctorAge = 18;
    private const int MaxDoctorAge = 100;

    private readonly IRepository<DbDoctor> _doctorRepository;
    private readonly IRepository<DbSpecialty> _specialtyRepository;
    private readonly IDoctorPhotoService _photoService;
    private readonly TimeProvider _timeProvider;

    public DoctorService(
        IRepository<DbDoctor> doctorRepository,
        IRepository<DbSpecialty> specialtyRepository,
        IDoctorPhotoService photoService,
        TimeProvider timeProvider)
    {
        _doctorRepository = doctorRepository;
        _specialtyRepository = specialtyRepository;
        _photoService = photoService;
        _timeProvider = timeProvider;
    }

    private DateOnly Today => DateOnly.FromDateTime(_timeProvider.GetUtcNow().UtcDateTime);

    /// <inheritdoc />
    public Task<IReadOnlyList<DoctorSummaryResponse>> GetDoctorsSummariesAsync(
        GetDoctorsRequest filter,
        CancellationToken cancellationToken = default) =>
        _doctorRepository.FindCollectionAsync(
            new DoctorsCatalogSpecification(filter),
            d => new DoctorSummaryResponse
            {
                Id = d.Id,
                Surname = d.Surname,
                Name = d.Name,
                Patronymic = d.Patronymic,
                Position = d.Position,
                PhotoUrl = d.PhotoUrl,
                IsActive = d.IsActive,
            },
            cancellationToken);

    /// <inheritdoc />
    public async Task<DoctorDetailsResponse> GetDoctorDetailsByIdAsync(
        int id,
        CancellationToken cancellationToken = default)
    {
        // Передаётся в SQL параметром — стаж считается в БД
        var currentYear = Today.Year;

        var doctor = await _doctorRepository.FindAsync(
            new DoctorByIdSpecification(id),
            d => new DoctorDetailsResponse
            {
                Id = d.Id,
                Surname = d.Surname,
                Name = d.Name,
                Patronymic = d.Patronymic,
                Position = d.Position,
                PhotoUrl = d.PhotoUrl,
                // Вызовы методов в итоговой проекции EF выполняет на клиенте после чтения строки
                Qualification = d.Qualification.GetDescription(),
                QualificationCode = QualificationMapping.ToContract(d.Qualification),
                CareerStartYear = d.CareerStartYear,
                ExperienceYears = currentYear - d.CareerStartYear,
                DateOfBirth = d.DateOfBirth,
                Description = d.Description,
                IsActive = d.IsActive,
                Specialties = d.Specialties
                    .OrderBy(s => s.Specialty.Title)
                    .Select(s => new SpecialtyResponse
                    {
                        Id = s.Specialty.Id,
                        Name = s.Specialty.Title,
                        Description = s.Specialty.Description,
                    })
                    .ToList(),
            },
            cancellationToken);

        return doctor ?? throw NotFoundException.For("врач", id);
    }

    /// <inheritdoc />
    public async Task<int> CreateAsync(CreateDoctorRequest request, CancellationToken cancellationToken = default)
    {
        var specialtyIds = await ValidateAsync(request, cancellationToken);

        var doctor = new DbDoctor { IsActive = true };
        Apply(doctor, request);
        foreach (var specialtyId in specialtyIds)
        {
            doctor.Specialties.Add(new DbDoctorSpecialtyM2M { SpecialtyId = specialtyId });
        }

        await _doctorRepository.AddAsync(doctor, cancellationToken);
        await _doctorRepository.SaveChangesAsync(cancellationToken);

        return doctor.Id;
    }

    /// <inheritdoc />
    public async Task UpdateAsync(int id, UpdateDoctorRequest request, CancellationToken cancellationToken = default)
    {
        var doctor = await _doctorRepository.GetAsync(new DoctorForUpdateSpecification(id), cancellationToken)
                     ?? throw NotFoundException.For("врач", id);

        var specialtyIds = await ValidateAsync(request, cancellationToken);

        var previousPhotoUrl = doctor.PhotoUrl;
        Apply(doctor, request);
        doctor.IsActive = request.IsActive;

        // Синхронизация связей: удаляем лишние, добавляем недостающие, общие не трогаем
        foreach (var link in doctor.Specialties.Where(l => !specialtyIds.Contains(l.SpecialtyId)).ToList())
        {
            doctor.Specialties.Remove(link);
        }

        var existingIds = doctor.Specialties.Select(l => l.SpecialtyId).ToHashSet();
        foreach (var specialtyId in specialtyIds.Where(sid => !existingIds.Contains(sid)))
        {
            doctor.Specialties.Add(new DbDoctorSpecialtyM2M { SpecialtyId = specialtyId });
        }

        await _doctorRepository.SaveChangesAsync(cancellationToken);

        // Прежний файл больше не нужен, если ссылку заменили или убрали
        if (!string.Equals(previousPhotoUrl, doctor.PhotoUrl, StringComparison.Ordinal))
        {
            await _photoService.DeleteStoredFileAsync(previousPhotoUrl);
        }
    }

    /// <inheritdoc />
    public async Task DeleteAsync(int id, CancellationToken cancellationToken = default)
    {
        var doctor = await _doctorRepository.GetAsync(new DoctorForUpdateSpecification(id), cancellationToken)
                     ?? throw NotFoundException.For("врач", id);

        if (!doctor.IsActive)
        {
            return;
        }

        doctor.IsActive = false;
        await _doctorRepository.SaveChangesAsync(cancellationToken);
    }

    /// <inheritdoc />
    public async Task DeletePermanentlyAsync(int id, CancellationToken cancellationToken = default)
    {
        var doctor = await _doctorRepository.GetAsync(new DoctorForUpdateSpecification(id), cancellationToken)
                     ?? throw NotFoundException.For("врач", id);

        var photoUrl = doctor.PhotoUrl;
        _doctorRepository.Remove(doctor);
        await _doctorRepository.SaveChangesAsync(cancellationToken);

        // Файл — только после того, как карточка точно удалена из БД
        await _photoService.DeleteStoredFileAsync(photoUrl);
    }

    /// <summary>Переносит общие поля запроса в сущность (строки нормализуются).</summary>
    private static void Apply(DbDoctor doctor, DoctorRequestBase request)
    {
        doctor.Surname = request.Surname.Trim();
        doctor.Name = request.Name.Trim();
        doctor.Patronymic = request.Patronymic.TrimToNull();
        doctor.DateOfBirth = request.DateOfBirth;
        doctor.Position = request.Position.Trim();
        doctor.Qualification = QualificationMapping.ToDomain(request.Qualification);
        doctor.CareerStartYear = request.CareerStartYear;
        doctor.Description = request.Description.TrimToNull();
        doctor.PhotoUrl = request.PhotoUrl.TrimToNull();
    }

    /// <summary>
    /// Бизнес-проверки, которые нельзя выразить атрибутами: согласованность дат и существование специальностей.
    /// </summary>
    /// <returns>Уникальные идентификаторы специальностей из запроса.</returns>
    /// <exception cref="ValidationException">Найдена хотя бы одна ошибка.</exception>
    private async Task<HashSet<int>> ValidateAsync(DoctorRequestBase request, CancellationToken cancellationToken)
    {
        var errors = new Dictionary<string, string[]>();
        var today = Today;

        if (string.IsNullOrWhiteSpace(request.Surname))
            errors["surname"] = ["Фамилия не может быть пустой."];
        if (string.IsNullOrWhiteSpace(request.Name))
            errors["name"] = ["Имя не может быть пустым."];
        if (string.IsNullOrWhiteSpace(request.Position))
            errors["position"] = ["Должность не может быть пустой."];

        if (request.DateOfBirth > today.AddYears(-MinDoctorAge) || request.DateOfBirth < today.AddYears(-MaxDoctorAge))
        {
            errors["dateOfBirth"] = [$"Возраст врача должен быть от {MinDoctorAge} до {MaxDoctorAge} лет."];
        }

        if (request.CareerStartYear > today.Year)
        {
            errors["careerStartYear"] = ["Год начала практики не может быть в будущем."];
        }
        else if (request.CareerStartYear < request.DateOfBirth.Year + MinDoctorAge)
        {
            errors["careerStartYear"] = [$"Год начала практики не может быть раньше {MinDoctorAge}-летия врача."];
        }

        var specialtyIds = (request.SpecialtyIds ?? []).ToHashSet();
        if (specialtyIds.Count > 0)
        {
            var found = await _specialtyRepository.FindCollectionAsync(
                new SpecialtiesByIdsSpecification(specialtyIds),
                s => s.Id,
                cancellationToken);

            var missing = specialtyIds.Except(found).Order().ToList();
            if (missing.Count > 0)
            {
                errors["specialtyIds"] = [$"Специальности не найдены: {string.Join(", ", missing)}."];
            }
        }

        if (errors.Count > 0)
        {
            throw new ValidationException(errors);
        }

        return specialtyIds;
    }
}
