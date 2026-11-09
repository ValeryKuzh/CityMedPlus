using System.Linq.Expressions;
using Catalog.Application.Common;
using Catalog.Application.Directions.Interfaces;
using Catalog.Application.Directions.Specifications;
using Catalog.Application.MedicalServices.Specifications;
using Catalog.Contracts.Directions.Requests;
using Catalog.Contracts.Directions.Responses;
using Catalog.Contracts.MedicalServices.Responses;
using Catalog.Contracts.PriceList;
using Catalog.Domain.Entities;
using Shared.Application.Exceptions;
using Shared.Application.Validation;
using Shared.Extensions.Strings;
using Shared.Persistence;

namespace Catalog.Application.Directions.Services;

internal class DirectionService : IDirectionService
{
    private readonly IRepository<DbDirection> _directionRepository;
    private readonly IRepository<DbMedicalService> _serviceRepository;

    public DirectionService(IRepository<DbDirection> directionRepository, IRepository<DbMedicalService> serviceRepository)
    {
        _directionRepository = directionRepository;
        _serviceRepository = serviceRepository;
    }

    /// <inheritdoc />
    public Task<IReadOnlyList<DirectionResponse>> GetAllAsync(GetDirectionsRequest filter, CancellationToken cancellationToken = default) =>
        _directionRepository.FindCollectionAsync(
            new DirectionsListSpecification(filter.IncludeInactive),
            ToSummary,
            cancellationToken);

    /// <inheritdoc />
    public Task<IReadOnlyList<DirectionResponse>> GetBySpecialtyAsync(int specialtyId, CancellationToken cancellationToken = default) =>
        _directionRepository.FindCollectionAsync(new DirectionsBySpecialtySpecification(specialtyId), ToSummary, cancellationToken);

    /// <inheritdoc />
    public async Task<DirectionDetailsResponse> GetByIdAsync(int id, CancellationToken cancellationToken = default) =>
        await _directionRepository.FindAsync(new DirectionByIdSpecification(id), ToDetails(includeInactiveServices: true), cancellationToken)
        ?? throw NotFoundException.For("направление", id);

    /// <inheritdoc />
    public async Task<DirectionDetailsResponse> GetBySlugAsync(string slug, bool includeInactive, CancellationToken cancellationToken = default) =>
        await _directionRepository.FindAsync(
            new DirectionBySlugSpecification(slug, includeInactive),
            ToDetails(includeInactiveServices: includeInactive),
            cancellationToken)
        ?? throw new NotFoundException($"Не найдено: направление «{slug}».");

    /// <inheritdoc />
    public Task<IReadOnlyList<PriceListGroupResponse>> GetPriceListAsync(CancellationToken cancellationToken = default) =>
        _directionRepository.FindCollectionAsync(
            new PriceListSpecification(),
            d => new PriceListGroupResponse
            {
                DirectionId = d.Id,
                Title = d.Title,
                Slug = d.Slug,
                SpecialtyId = d.SpecialtyId,
                Services = d.Services
                    .Where(s => s.IsActive)
                    .OrderBy(s => s.SortOrder)
                    .ThenBy(s => s.Title)
                    .Select(s => new MedicalServiceResponse
                    {
                        Id = s.Id,
                        DirectionId = d.Id,
                        DirectionTitle = d.Title,
                        DirectionSlug = d.Slug,
                        Title = s.Title,
                        Price = s.Price,
                        IsPriceFrom = s.IsPriceFrom,
                        IsOnlineBookable = s.IsOnlineBookable,
                        DurationMinutes = s.DurationMinutes,
                        Preparation = s.Preparation,
                        SortOrder = s.SortOrder,
                        IsActive = s.IsActive,
                    })
                    .ToList(),
            },
            cancellationToken);

    /// <inheritdoc />
    public async Task<int> CreateAsync(DirectionRequest request, CancellationToken cancellationToken = default)
    {
        var title = Guard.NotBlank(request.Title, "title");
        await EnsureTitleIsFreeAsync(title, exceptId: null, cancellationToken);
        var slug = await ResolveSlugAsync(request.Slug, title, exceptId: null, cancellationToken);

        var direction = new DbDirection { Title = title, Slug = slug };
        Apply(direction, request);

        await _directionRepository.AddAsync(direction, cancellationToken);
        await _directionRepository.SaveChangesAsync(cancellationToken);

        return direction.Id;
    }

    /// <inheritdoc />
    public async Task UpdateAsync(int id, DirectionRequest request, CancellationToken cancellationToken = default)
    {
        var direction = await _directionRepository.GetAsync(new DirectionByIdSpecification(id, forUpdate: true), cancellationToken)
                        ?? throw NotFoundException.For("направление", id);

        var title = Guard.NotBlank(request.Title, "title");
        await EnsureTitleIsFreeAsync(title, exceptId: id, cancellationToken);

        direction.Title = title;
        direction.Slug = await ResolveSlugAsync(request.Slug, title, exceptId: id, cancellationToken);
        Apply(direction, request);

        await _directionRepository.SaveChangesAsync(cancellationToken);
    }

    /// <inheritdoc />
    public async Task DeleteAsync(int id, CancellationToken cancellationToken = default)
    {
        var direction = await _directionRepository.GetAsync(new DirectionByIdSpecification(id, forUpdate: true), cancellationToken)
                        ?? throw NotFoundException.For("направление", id);

        if (await _serviceRepository.AnyAsync(new MedicalServicesByDirectionSpecification(id), cancellationToken))
        {
            throw new ConflictException(
                $"В направлении «{direction.Title}» есть услуги. Удалите или перенесите их, либо просто скройте направление с сайта.");
        }

        _directionRepository.Remove(direction);
        await _directionRepository.SaveChangesAsync(cancellationToken);
    }

    /// <summary>Переносит общие поля запроса в сущность (строки нормализуются).</summary>
    private static void Apply(DbDirection direction, DirectionRequest request)
    {
        direction.Description = request.Description.TrimToNull();
        direction.SpecialtyId = request.SpecialtyId;
        direction.SortOrder = request.SortOrder;
        direction.IsActive = request.IsActive;
    }

    private static readonly Expression<Func<DbDirection, DirectionResponse>> ToSummary = d => new DirectionResponse
    {
        Id = d.Id,
        Title = d.Title,
        Slug = d.Slug,
        Description = d.Description,
        SpecialtyId = d.SpecialtyId,
        SortOrder = d.SortOrder,
        IsActive = d.IsActive,
        ServicesCount = d.Services.Count(s => s.IsActive),
        MinPrice = d.Services.Where(s => s.IsActive).Min(s => (decimal?)s.Price),
    };

    /// <summary>Проекция страницы направления: услуги по порядку, скрытые — только по запросу.</summary>
    private static Expression<Func<DbDirection, DirectionDetailsResponse>> ToDetails(bool includeInactiveServices) =>
        d => new DirectionDetailsResponse
        {
            Id = d.Id,
            Title = d.Title,
            Slug = d.Slug,
            Description = d.Description,
            SpecialtyId = d.SpecialtyId,
            SortOrder = d.SortOrder,
            IsActive = d.IsActive,
            ServicesCount = d.Services.Count(s => s.IsActive),
            MinPrice = d.Services.Where(s => s.IsActive).Min(s => (decimal?)s.Price),
            Services = d.Services
                .Where(s => includeInactiveServices || s.IsActive)
                .OrderBy(s => s.SortOrder)
                .ThenBy(s => s.Title)
                .Select(s => new MedicalServiceResponse
                {
                    Id = s.Id,
                    DirectionId = d.Id,
                    DirectionTitle = d.Title,
                    DirectionSlug = d.Slug,
                    Title = s.Title,
                    Price = s.Price,
                    IsPriceFrom = s.IsPriceFrom,
                    IsOnlineBookable = s.IsOnlineBookable,
                    DurationMinutes = s.DurationMinutes,
                    Preparation = s.Preparation,
                    SortOrder = s.SortOrder,
                    IsActive = s.IsActive,
                })
                .ToList(),
        };

    private async Task EnsureTitleIsFreeAsync(string title, int? exceptId, CancellationToken cancellationToken)
    {
        if (await _directionRepository.AnyAsync(new DirectionTitleTakenSpecification(title, exceptId), cancellationToken))
        {
            throw new ConflictException($"Направление «{title}» уже существует.");
        }
    }

    /// <summary>
    /// Заданный адрес страницы проверяется и должен быть свободен; пустой — формируется из названия,
    /// при совпадении с чужим получает суффикс -2, -3…
    /// </summary>
    private async Task<string> ResolveSlugAsync(string? requested, string title, int? exceptId, CancellationToken cancellationToken)
    {
        if (!string.IsNullOrWhiteSpace(requested))
        {
            var slug = requested.Trim().ToLowerInvariant();
            if (!SlugGenerator.IsValid(slug))
            {
                throw new ValidationException("slug", "Только латинские буквы, цифры и дефисы, например «kardiologiya».");
            }

            if (await _directionRepository.AnyAsync(new DirectionSlugTakenSpecification(slug, exceptId), cancellationToken))
            {
                throw new ConflictException($"Адрес страницы «{slug}» уже занят другим направлением.");
            }

            return slug;
        }

        var baseSlug = SlugGenerator.FromText(title);
        if (baseSlug.Length == 0)
        {
            throw new ValidationException("slug", "Не удалось составить адрес страницы из названия — задайте его вручную.");
        }

        var candidate = baseSlug;
        for (var suffix = 2; await _directionRepository.AnyAsync(new DirectionSlugTakenSpecification(candidate, exceptId), cancellationToken); suffix++)
        {
            candidate = $"{baseSlug}-{suffix}";
        }

        return candidate;
    }
}
