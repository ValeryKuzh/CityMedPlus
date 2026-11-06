using Booking.Application.Common;
using Booking.Application.External;
using Booking.Application.Rooms.Interfaces;
using Booking.Application.Rooms.Specifications;
using Booking.Application.Shifts.Specifications;
using Booking.Contracts.Rooms.Requests;
using Booking.Contracts.Rooms.Responses;
using Booking.Domain.Entities;
using Shared.Application.Exceptions;
using Shared.Persistence;

namespace Booking.Application.Rooms.Services;

/// <inheritdoc />
internal class DoctorRoomService : IDoctorRoomService
{
    private readonly IRepository<DbDoctorRoom> _doctorRoomRepository;
    private readonly IRepository<DbRoom> _roomRepository;
    private readonly IRepository<DbShift> _shiftRepository;
    private readonly IDoctorDirectory _doctors;
    private readonly IClinicClock _clock;

    public DoctorRoomService(
        IRepository<DbDoctorRoom> doctorRoomRepository,
        IRepository<DbRoom> roomRepository,
        IRepository<DbShift> shiftRepository,
        IDoctorDirectory doctors,
        IClinicClock clock)
    {
        _doctorRoomRepository = doctorRoomRepository;
        _roomRepository = roomRepository;
        _shiftRepository = shiftRepository;
        _doctors = doctors;
        _clock = clock;
    }

    /// <inheritdoc />
    public Task<IReadOnlyList<DoctorRoomResponse>> GetAllAsync(CancellationToken cancellationToken = default) =>
        _doctorRoomRepository.FindCollectionAsync(
            new DoctorRoomsListSpecification(),
            d => new DoctorRoomResponse
            {
                DoctorId = d.DoctorId,
                RoomId = d.RoomId,
                RoomTitle = d.Room.Title,
                LocationId = d.Room.LocationId,
                RoomIsActive = d.Room.IsActive,
            },
            cancellationToken);

    /// <inheritdoc />
    public async Task<DoctorRoomResponse> GetAsync(int doctorId, CancellationToken cancellationToken = default) =>
        await _doctorRoomRepository.FindAsync(
            new DoctorRoomByDoctorSpecification(doctorId),
            d => new DoctorRoomResponse
            {
                DoctorId = d.DoctorId,
                RoomId = d.RoomId,
                RoomTitle = d.Room.Title,
                LocationId = d.Room.LocationId,
                RoomIsActive = d.Room.IsActive,
            },
            cancellationToken)
        ?? throw new NotFoundException($"За специалистом {doctorId} кабинет не закреплён.");

    /// <inheritdoc />
    public async Task<DoctorRoomChangeResponse> AssignAsync(int doctorId, DoctorRoomRequest request, CancellationToken cancellationToken = default)
    {
        if (await _doctors.GetByIdAsync(doctorId, cancellationToken) is null)
        {
            throw new ValidationException("doctorId", "Специалист не найден.");
        }

        var room = await _roomRepository.GetAsync(new RoomByIdSpecification(request.RoomId), cancellationToken);
        if (room is null || !room.IsActive)
        {
            throw new ValidationException("roomId", "Кабинет не найден или выключен.");
        }

        var assignment = await _doctorRoomRepository.GetAsync(new DoctorRoomByDoctorSpecification(doctorId, forUpdate: true), cancellationToken);
        if (assignment is null)
        {
            await _doctorRoomRepository.AddAsync(new DbDoctorRoom { DoctorId = doctorId, RoomId = room.Id }, cancellationToken);
        }
        else
        {
            assignment.RoomId = room.Id;
        }

        var moved = 0;
        var skipped = new List<string>();
        if (request.MoveFutureShifts)
        {
            // Только не начавшиеся смены: идущая сейчас остаётся там, где пациенты её ждут
            var shifts = await _shiftRepository.GetCollectionAsync(
                new DoctorFutureShiftsSpecification(doctorId, _clock.Now, room.Id), cancellationToken);
            foreach (var shift in shifts)
            {
                if (await _shiftRepository.AnyAsync(new RoomShiftOverlapSpecification(room.Id, shift.StartAt, shift.EndAt, shift.Id), cancellationToken))
                {
                    skipped.Add(shift.StartAt.ToString("dd.MM"));
                    continue;
                }

                shift.RoomId = room.Id;
                moved++;
            }
        }

        // Один SaveChanges: закрепление и перенос смен — вместе или никак
        await _doctorRoomRepository.SaveChangesAsync(cancellationToken);

        return new DoctorRoomChangeResponse
        {
            Assignment = await GetAsync(doctorId, cancellationToken),
            MovedShifts = moved,
            SkippedDays = skipped,
        };
    }

    /// <inheritdoc />
    public async Task RemoveAsync(int doctorId, CancellationToken cancellationToken = default)
    {
        var assignment = await _doctorRoomRepository.GetAsync(new DoctorRoomByDoctorSpecification(doctorId, forUpdate: true), cancellationToken);
        if (assignment is null)
        {
            return;
        }

        _doctorRoomRepository.Remove(assignment);
        await _doctorRoomRepository.SaveChangesAsync(cancellationToken);
    }
}
