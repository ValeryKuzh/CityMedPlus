using Booking.Application.Appointments.Specifications;
using Booking.Application.Common;
using Booking.Application.External;
using Booking.Application.Rooms.Specifications;
using Booking.Application.Shifts.Interfaces;
using Booking.Application.Shifts.Specifications;
using Booking.Contracts.Shifts.Requests;
using Booking.Contracts.Shifts.Responses;
using Booking.Domain.Entities;
using Booking.Domain.Enums;
using Shared.Application.Exceptions;
using Shared.Persistence;

namespace Booking.Application.Shifts.Services;

/// <inheritdoc />
internal class ShiftService : IShiftService
{
    private const int MaxRangeDays = 62;
    private static readonly TimeSpan MinShiftLength = TimeSpan.FromMinutes(30);
    private static readonly TimeSpan MaxShiftLength = TimeSpan.FromHours(16);

    private readonly IRepository<DbShift> _shiftRepository;
    private readonly IRepository<DbRoom> _roomRepository;
    private readonly IRepository<DbAppointment> _appointmentRepository;
    private readonly IRepository<DbDoctorRoom> _doctorRoomRepository;
    private readonly IDoctorDirectory _doctors;
    private readonly IClinicClock _clock;

    public ShiftService(
        IRepository<DbShift> shiftRepository,
        IRepository<DbRoom> roomRepository,
        IRepository<DbAppointment> appointmentRepository,
        IRepository<DbDoctorRoom> doctorRoomRepository,
        IDoctorDirectory doctors,
        IClinicClock clock)
    {
        _shiftRepository = shiftRepository;
        _roomRepository = roomRepository;
        _appointmentRepository = appointmentRepository;
        _doctorRoomRepository = doctorRoomRepository;
        _doctors = doctors;
        _clock = clock;
    }

    /// <inheritdoc />
    public Task<IReadOnlyList<ShiftResponse>> GetAllAsync(GetShiftsRequest filter, CancellationToken cancellationToken = default)
    {
        if (filter.To < filter.From)
        {
            throw new ValidationException("to", "Конец периода раньше начала.");
        }

        if (filter.To.DayNumber - filter.From.DayNumber > MaxRangeDays)
        {
            throw new ValidationException("to", $"Период не длиннее {MaxRangeDays} дней.");
        }

        return _shiftRepository.FindCollectionAsync(
            new ShiftsListSpecification(
                filter.From.ToDateTime(TimeOnly.MinValue),
                filter.To.AddDays(1).ToDateTime(TimeOnly.MinValue),
                filter.DoctorId,
                filter.RoomId),
            s => new ShiftResponse
            {
                Id = s.Id,
                DoctorId = s.DoctorId,
                RoomId = s.RoomId,
                RoomTitle = s.Room.Title,
                LocationId = s.Room.LocationId,
                StartAt = s.StartAt,
                EndAt = s.EndAt,
                BookedMinutes = s.Appointments.Where(a => a.Status != DbAppointmentStatus.Cancelled).Sum(a => a.DurationMinutes),
                AppointmentsCount = s.Appointments.Count(a => a.Status != DbAppointmentStatus.Cancelled),
            },
            cancellationToken);
    }

    /// <inheritdoc />
    public async Task<ShiftResponse> GetByIdAsync(int id, CancellationToken cancellationToken = default) =>
        await _shiftRepository.FindAsync(
            new ShiftByIdSpecification(id),
            s => new ShiftResponse
            {
                Id = s.Id,
                DoctorId = s.DoctorId,
                RoomId = s.RoomId,
                RoomTitle = s.Room.Title,
                LocationId = s.Room.LocationId,
                StartAt = s.StartAt,
                EndAt = s.EndAt,
                BookedMinutes = s.Appointments.Where(a => a.Status != DbAppointmentStatus.Cancelled).Sum(a => a.DurationMinutes),
                AppointmentsCount = s.Appointments.Count(a => a.Status != DbAppointmentStatus.Cancelled),
            },
            cancellationToken)
        ?? throw NotFoundException.For("смена", id);

    /// <inheritdoc />
    public async Task<IReadOnlyList<ShiftResponse>> CreateAsync(ShiftRequest request, CancellationToken cancellationToken = default)
    {
        var (start, end) = ValidateTime(request);
        if (request.Date < _clock.Today)
        {
            throw new ValidationException("date", "Нельзя составить расписание на прошедший день.");
        }

        var roomId = await ResolveDoctorAndRoomAsync(request, cancellationToken);

        var created = new List<DbShift>();
        for (var week = 0; week <= request.RepeatWeeks; week++)
        {
            var shiftStart = start.AddDays(7 * week);
            var shiftEnd = end.AddDays(7 * week);
            await EnsureFreeAsync(request.DoctorId, roomId, shiftStart, shiftEnd, null, cancellationToken);

            var shift = new DbShift { DoctorId = request.DoctorId, RoomId = roomId, StartAt = shiftStart, EndAt = shiftEnd };
            await _shiftRepository.AddAsync(shift, cancellationToken);
            created.Add(shift);
        }

        await _shiftRepository.SaveChangesAsync(cancellationToken);

        var result = new List<ShiftResponse>();
        foreach (var shift in created)
        {
            result.Add(await GetByIdAsync(shift.Id, cancellationToken));
        }

        return result;
    }

    /// <inheritdoc />
    public async Task UpdateAsync(int id, ShiftRequest request, CancellationToken cancellationToken = default)
    {
        var shift = await _shiftRepository.GetAsync(new ShiftByIdSpecification(id, forUpdate: true), cancellationToken)
                    ?? throw NotFoundException.For("смена", id);

        var (start, end) = ValidateTime(request);
        var roomId = await ResolveDoctorAndRoomAsync(request, cancellationToken);
        await EnsureFreeAsync(request.DoctorId, roomId, start, end, id, cancellationToken);

        var appointments = await _appointmentRepository.GetCollectionAsync(
            new ActiveShiftAppointmentsSpecification(id), cancellationToken);
        if (appointments.Count > 0 && request.DoctorId != shift.DoctorId)
        {
            throw new ConflictException("В смене есть записи — специалиста не сменить. Перенесите или отмените записи.");
        }

        if (appointments.Any(a => a.StartAt < start || a.EndAt > end))
        {
            throw new ConflictException("Часть записей не помещается в новое время смены — сначала перенесите их.");
        }

        shift.DoctorId = request.DoctorId;
        shift.RoomId = roomId;
        shift.StartAt = start;
        shift.EndAt = end;
        await _shiftRepository.SaveChangesAsync(cancellationToken);
    }

    /// <inheritdoc />
    public async Task DeleteAsync(int id, CancellationToken cancellationToken = default)
    {
        var shift = await _shiftRepository.GetAsync(new ShiftByIdSpecification(id, forUpdate: true), cancellationToken)
                    ?? throw NotFoundException.For("смена", id);

        var appointments = await _appointmentRepository.GetCollectionAsync(
            new ActiveShiftAppointmentsSpecification(id), cancellationToken);
        if (appointments.Count > 0)
        {
            throw new ConflictException($"В смене есть записи ({appointments.Count}) — сначала отмените или перенесите их.");
        }

        _shiftRepository.Remove(shift);
        await _shiftRepository.SaveChangesAsync(cancellationToken);
    }

    /// <inheritdoc />
    public async Task<CopyWeekResponse> CopyWeekAsync(CopyWeekRequest request, CancellationToken cancellationToken = default)
    {
        var offsetDays = request.TargetWeekStart.DayNumber - request.SourceWeekStart.DayNumber;
        if (offsetDays == 0 || offsetDays % 7 != 0)
        {
            throw new ValidationException("targetWeekStart", "Неделя назначения должна отличаться от образца на целое число недель.");
        }

        if (request.TargetWeekStart.AddDays(6) < _clock.Today)
        {
            throw new ValidationException("targetWeekStart", "Нельзя копировать расписание в прошлое.");
        }

        var source = await _shiftRepository.GetCollectionAsync(
            new ShiftsListSpecification(
                request.SourceWeekStart.ToDateTime(TimeOnly.MinValue),
                request.SourceWeekStart.AddDays(7).ToDateTime(TimeOnly.MinValue),
                request.DoctorId,
                null),
            cancellationToken);

        // Закреплённый кабинет важнее кабинета в образце: если специалиста пересадили, новая неделя уже в новом кабинете
        var doctorIds = source.Select(s => s.DoctorId).Distinct().ToList();
        var assignedRooms = (await _doctorRoomRepository.GetCollectionAsync(new DoctorRoomsListSpecification(doctorIds), cancellationToken))
            .Where(d => d.Room.IsActive)
            .ToDictionary(d => d.DoctorId, d => d.RoomId);

        var created = 0;
        var skipped = 0;
        var today = _clock.Today.ToDateTime(TimeOnly.MinValue);
        foreach (var shift in source)
        {
            var start = shift.StartAt.AddDays(offsetDays);
            var end = shift.EndAt.AddDays(offsetDays);
            var roomId = assignedRooms.GetValueOrDefault(shift.DoctorId, shift.RoomId);
            if (start < today
                || await _shiftRepository.AnyAsync(new DoctorShiftOverlapSpecification(shift.DoctorId, start, end), cancellationToken)
                || await _shiftRepository.AnyAsync(new RoomShiftOverlapSpecification(roomId, start, end), cancellationToken))
            {
                skipped++;
                continue;
            }

            await _shiftRepository.AddAsync(new DbShift { DoctorId = shift.DoctorId, RoomId = roomId, StartAt = start, EndAt = end }, cancellationToken);
            created++;
        }

        await _shiftRepository.SaveChangesAsync(cancellationToken);
        return new CopyWeekResponse { Created = created, Skipped = skipped };
    }

    private static (DateTime Start, DateTime End) ValidateTime(ShiftRequest request)
    {
        var start = request.Date.ToDateTime(request.StartTime);
        var end = request.Date.ToDateTime(request.EndTime);
        if (end <= start)
        {
            throw new ValidationException("endTime", "Конец смены должен быть позже начала.");
        }

        if (end - start < MinShiftLength)
        {
            throw new ValidationException("endTime", "Смена не короче 30 минут.");
        }

        if (end - start > MaxShiftLength)
        {
            throw new ValidationException("endTime", "Смена не длиннее 16 часов.");
        }

        return (start, end);
    }

    /// <summary>Проверяет специалиста и кабинет; без кабинета в запросе — берёт закреплённый за специалистом.</summary>
    private async Task<int> ResolveDoctorAndRoomAsync(ShiftRequest request, CancellationToken cancellationToken)
    {
        if (await _doctors.GetByIdAsync(request.DoctorId, cancellationToken) is null)
        {
            throw new ValidationException("doctorId", "Специалист не найден.");
        }

        var roomId = request.RoomId
                     ?? (await _doctorRoomRepository.GetAsync(new DoctorRoomByDoctorSpecification(request.DoctorId), cancellationToken))?.RoomId
                     ?? throw new ValidationException("roomId", "За специалистом не закреплён кабинет — выберите кабинет.");

        var room = await _roomRepository.GetAsync(new RoomByIdSpecification(roomId), cancellationToken);
        if (room is null || !room.IsActive)
        {
            throw new ValidationException("roomId", "Кабинет не найден или выключен.");
        }

        return roomId;
    }

    private async Task EnsureFreeAsync(int doctorId, int roomId, DateTime start, DateTime end, int? excludeId, CancellationToken cancellationToken)
    {
        var day = start.ToString("dd.MM");
        if (await _shiftRepository.AnyAsync(new DoctorShiftOverlapSpecification(doctorId, start, end, excludeId), cancellationToken))
        {
            throw new ConflictException($"У специалиста уже есть смена {day} в это время.");
        }

        if (await _shiftRepository.AnyAsync(new RoomShiftOverlapSpecification(roomId, start, end, excludeId), cancellationToken))
        {
            throw new ConflictException($"Кабинет {day} в это время занят другим специалистом.");
        }
    }
}
