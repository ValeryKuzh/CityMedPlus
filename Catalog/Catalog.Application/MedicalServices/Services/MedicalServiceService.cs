using Catalog.Application.Directions.Specifications;
using Catalog.Application.MedicalServices.Interfaces;
using Catalog.Application.MedicalServices.Specifications;
using Catalog.Contracts.MedicalServices.Requests;
using Catalog.Contracts.MedicalServices.Responses;
using Catalog.Domain.Entities;
using Shared.Application.Exceptions;
using Shared.Application.Validation;
using Shared.Extensions.Strings;
using Shared.Persistence;

namespace Catalog.Application.MedicalServices.Services;

internal class MedicalServiceService : IMedicalServiceService
{
    private readonly IRepository<DbMedicalService> _serviceRepository;
    private readonly IRepository<DbDirection> _directionRepository;

    public MedicalServiceService(IRepository<DbMedicalService> serviceRepository, IRepository<DbDirection> directionRepository)
    {
        _serviceRepository = serviceRepository;
        _directionRepository = directionRepository;
    }

    /// <inheritdoc />
    public Task<IReadOnlyList<MedicalServiceResponse>> GetAllAsync(GetMedicalServicesRequest filter, CancellationToken cancellationToken = default) =>
        _serviceRepository.FindCollectionAsync(
            new MedicalServicesListSpecification(filter),
            s => new MedicalServiceResponse
            {
                Id = s.Id,
                DirectionId = s.DirectionId,
                DirectionTitle = s.Direction.Title,
                DirectionSlug = s.Direction.Slug,
                Title = s.Title,
                Price = s.Price,
                IsPriceFrom = s.IsPriceFrom,
                IsOnlineBookable = s.IsOnlineBookable,
                DurationMinutes = s.DurationMinutes,
                Preparation = s.Preparation,
                SortOrder = s.SortOrder,
                IsActive = s.IsActive,
            },
            cancellationToken);

    /// <inheritdoc />
    public async Task<MedicalServiceResponse> GetByIdAsync(int id, CancellationToken cancellationToken = default) =>
        await _serviceRepository.FindAsync(
            new MedicalServiceByIdSpecification(id),
            s => new MedicalServiceResponse
            {
                Id = s.Id,
                DirectionId = s.DirectionId,
                DirectionTitle = s.Direction.Title,
                DirectionSlug = s.Direction.Slug,
                Title = s.Title,
                Price = s.Price,
                IsPriceFrom = s.IsPriceFrom,
                IsOnlineBookable = s.IsOnlineBookable,
                DurationMinutes = s.DurationMinutes,
                Preparation = s.Preparation,
                SortOrder = s.SortOrder,
                IsActive = s.IsActive,
            },
            cancellationToken)
        ?? throw NotFoundException.For("услуга", id);

    /// <inheritdoc />
    public async Task<int> CreateAsync(MedicalServiceRequest request, CancellationToken cancellationToken = default)
    {
        var service = new DbMedicalService();
        await ApplyAsync(service, request, cancellationToken);

        await _serviceRepository.AddAsync(service, cancellationToken);
        await _serviceRepository.SaveChangesAsync(cancellationToken);

        return service.Id;
    }

    /// <inheritdoc />
    public async Task UpdateAsync(int id, MedicalServiceRequest request, CancellationToken cancellationToken = default)
    {
        var service = await _serviceRepository.GetAsync(new MedicalServiceByIdSpecification(id, forUpdate: true), cancellationToken)
                      ?? throw NotFoundException.For("услуга", id);

        await ApplyAsync(service, request, cancellationToken);
        await _serviceRepository.SaveChangesAsync(cancellationToken);
    }

    /// <inheritdoc />
    public async Task DeleteAsync(int id, CancellationToken cancellationToken = default)
    {
        var service = await _serviceRepository.GetAsync(new MedicalServiceByIdSpecification(id, forUpdate: true), cancellationToken)
                      ?? throw NotFoundException.For("услуга", id);

        _serviceRepository.Remove(service);
        await _serviceRepository.SaveChangesAsync(cancellationToken);
    }

    /// <summary>Проверяет запрос и переносит его в сущность (строки нормализуются, цена — до копеек).</summary>
    private async Task ApplyAsync(DbMedicalService service, MedicalServiceRequest request, CancellationToken cancellationToken)
    {
        var title = Guard.NotBlank(request.Title, "title");

        if (!await _directionRepository.AnyAsync(new DirectionByIdSpecification(request.DirectionId), cancellationToken))
        {
            throw new ValidationException("directionId", "Направление не найдено.");
        }

        service.DirectionId = request.DirectionId;
        service.Title = title;
        service.Price = Math.Round(request.Price, 2, MidpointRounding.AwayFromZero);
        service.IsPriceFrom = request.IsPriceFrom;
        if (request.IsOnlineBookable && request.DurationMinutes is null)
        {
            throw new ValidationException("durationMinutes", "Чтобы услугу можно было заказать через сайт, укажите длительность — она задаёт длину слота.");
        }

        service.DurationMinutes = request.DurationMinutes;
        service.IsOnlineBookable = request.IsOnlineBookable;
        service.Preparation = request.Preparation.TrimToNull();
        service.SortOrder = request.SortOrder;
        service.IsActive = request.IsActive;
    }
}
