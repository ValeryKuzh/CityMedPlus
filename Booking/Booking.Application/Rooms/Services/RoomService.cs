using Booking.Application.Rooms.Interfaces;
using Booking.Application.Rooms.Specifications;
using Booking.Contracts.Rooms.Requests;
using Booking.Contracts.Rooms.Responses;
using Booking.Domain.Entities;
using Shared.Application.Exceptions;
using Shared.Application.Validation;
using Shared.Persistence;

namespace Booking.Application.Rooms.Services;

/// <inheritdoc />
internal class RoomService : IRoomService
{
    private readonly IRepository<DbRoom> _roomRepository;
    private readonly IRepository<DbShift> _shiftRepository;
    private readonly IRepository<DbDoctorRoom> _doctorRoomRepository;

    public RoomService(IRepository<DbRoom> roomRepository, IRepository<DbShift> shiftRepository, IRepository<DbDoctorRoom> doctorRoomRepository)
    {
        _doctorRoomRepository = doctorRoomRepository;
        _roomRepository = roomRepository;
        _shiftRepository = shiftRepository;
    }

    /// <inheritdoc />
    public Task<IReadOnlyList<RoomResponse>> GetAllAsync(bool includeInactive, CancellationToken cancellationToken = default) =>
        _roomRepository.FindCollectionAsync(
            new RoomsListSpecification(includeInactive),
            r => new RoomResponse { Id = r.Id, LocationId = r.LocationId, Title = r.Title, IsActive = r.IsActive },
            cancellationToken);

    /// <inheritdoc />
    public async Task<RoomResponse> GetByIdAsync(int id, CancellationToken cancellationToken = default) =>
        await _roomRepository.FindAsync(
            new RoomByIdSpecification(id),
            r => new RoomResponse { Id = r.Id, LocationId = r.LocationId, Title = r.Title, IsActive = r.IsActive },
            cancellationToken)
        ?? throw NotFoundException.For("кабинет", id);

    /// <inheritdoc />
    public async Task<int> CreateAsync(RoomRequest request, CancellationToken cancellationToken = default)
    {
        var room = new DbRoom();
        await ApplyAsync(room, request, null, cancellationToken);

        await _roomRepository.AddAsync(room, cancellationToken);
        await _roomRepository.SaveChangesAsync(cancellationToken);
        return room.Id;
    }

    /// <inheritdoc />
    public async Task UpdateAsync(int id, RoomRequest request, CancellationToken cancellationToken = default)
    {
        var room = await _roomRepository.GetAsync(new RoomByIdSpecification(id, forUpdate: true), cancellationToken)
                   ?? throw NotFoundException.For("кабинет", id);

        await ApplyAsync(room, request, id, cancellationToken);
        await _roomRepository.SaveChangesAsync(cancellationToken);
    }

    /// <inheritdoc />
    public async Task DeleteAsync(int id, CancellationToken cancellationToken = default)
    {
        var room = await _roomRepository.GetAsync(new RoomByIdSpecification(id, forUpdate: true), cancellationToken)
                   ?? throw NotFoundException.For("кабинет", id);

        if (await _shiftRepository.AnyAsync(new RoomHasShiftsSpecification(id), cancellationToken))
        {
            throw new ConflictException("Кабинет есть в расписании — выключите его вместо удаления.");
        }

        if (await _doctorRoomRepository.AnyAsync(new RoomHasDoctorsSpecification(id), cancellationToken))
        {
            throw new ConflictException("Кабинет закреплён за специалистами — сначала закрепите за ними другой кабинет.");
        }

        _roomRepository.Remove(room);
        await _roomRepository.SaveChangesAsync(cancellationToken);
    }

    private async Task ApplyAsync(DbRoom room, RoomRequest request, int? excludeId, CancellationToken cancellationToken)
    {
        var locationId = Guard.NotBlank(request.LocationId, "locationId");
        var title = Guard.NotBlank(request.Title, "title");

        if (await _roomRepository.AnyAsync(new RoomTitleTakenSpecification(locationId, title, excludeId), cancellationToken))
        {
            throw new ConflictException($"Кабинет «{title}» в этом помещении уже есть.");
        }

        room.LocationId = locationId;
        room.Title = title;
        room.IsActive = request.IsActive;
    }
}
