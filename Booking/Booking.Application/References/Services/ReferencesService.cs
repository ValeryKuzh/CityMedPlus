using Booking.Application.Appointments.Specifications;
using Booking.Application.Common;
using Booking.Application.References.Interfaces;
using Booking.Application.Rooms.Specifications;
using Booking.Application.Shifts.Specifications;
using Booking.Application.Waitlist.Specifications;
using Booking.Contracts.References;
using Booking.Domain.Entities;
using Shared.Application.Exceptions;
using Shared.Persistence;

namespace Booking.Application.References.Services;

/// <inheritdoc />
internal class ReferencesService : IReferencesService
{
    private readonly IRepository<DbShift> _shiftRepository;
    private readonly IRepository<DbAppointment> _appointmentRepository;
    private readonly IRepository<DbWaitlistEntry> _entryRepository;
    private readonly IRepository<DbDoctorRoom> _doctorRoomRepository;
    private readonly IClinicClock _clock;

    public ReferencesService(
        IRepository<DbShift> shiftRepository,
        IRepository<DbAppointment> appointmentRepository,
        IRepository<DbWaitlistEntry> entryRepository,
        IRepository<DbDoctorRoom> doctorRoomRepository,
        IClinicClock clock)
    {
        _shiftRepository = shiftRepository;
        _appointmentRepository = appointmentRepository;
        _entryRepository = entryRepository;
        _doctorRoomRepository = doctorRoomRepository;
        _clock = clock;
    }

    /// <inheritdoc />
    public async Task<DoctorReferencesResponse> GetDoctorAsync(int doctorId, CancellationToken cancellationToken = default)
    {
        var now = _clock.Now;
        var shiftStarts = await _shiftRepository.FindCollectionAsync(new DoctorShiftsSpecification(doctorId), s => s.StartAt, cancellationToken);
        var futureAppointments = await _appointmentRepository.FindCollectionAsync(
            new DoctorFutureAppointmentsSpecification(doctorId, now), a => a.Id, cancellationToken);
        var openRequests = await _entryRepository.FindCollectionAsync(new DoctorOpenWaitlistSpecification(doctorId), e => e.Id, cancellationToken);
        var roomTitle = await _doctorRoomRepository.FindAsync(new DoctorRoomByDoctorSpecification(doctorId), d => d.Room.Title, cancellationToken);

        return new DoctorReferencesResponse
        {
            Shifts = shiftStarts.Count,
            FutureShifts = shiftStarts.Count(start => start > now),
            ActiveFutureAppointments = futureAppointments.Count,
            OpenRequests = openRequests.Count,
            RoomTitle = roomTitle,
        };
    }

    /// <inheritdoc />
    public async Task CleanupDoctorAsync(int doctorId, CancellationToken cancellationToken = default)
    {
        var futureAppointments = await _appointmentRepository.FindCollectionAsync(
            new DoctorFutureAppointmentsSpecification(doctorId, _clock.Now), a => a.Id, cancellationToken);
        if (futureAppointments.Count > 0)
        {
            throw new ConflictException(
                $"У специалиста есть действующие записи в будущем ({futureAppointments.Count}) — сначала отмените или перенесите их.");
        }

        var shifts = await _shiftRepository.GetCollectionAsync(new DoctorShiftsSpecification(doctorId, forUpdate: true), cancellationToken);
        _shiftRepository.RemoveRange(shifts);

        var assignment = await _doctorRoomRepository.GetAsync(new DoctorRoomByDoctorSpecification(doctorId, forUpdate: true), cancellationToken);
        if (assignment is not null)
        {
            _doctorRoomRepository.Remove(assignment);
        }

        var requests = await _entryRepository.GetCollectionAsync(new DoctorOpenWaitlistSpecification(doctorId, forUpdate: true), cancellationToken);
        foreach (var request in requests)
        {
            request.DoctorId = null;
            request.DoctorName = null;
        }

        // Контекст один на запрос: смены, кабинет и заявки меняются одним SaveChanges, вместе или никак
        await _shiftRepository.SaveChangesAsync(cancellationToken);
    }

    /// <inheritdoc />
    public async Task<ServiceReferencesResponse> GetServiceAsync(int serviceId, CancellationToken cancellationToken = default)
    {
        var futureAppointments = await _appointmentRepository.FindCollectionAsync(
            new ServiceFutureAppointmentsSpecification(serviceId, _clock.Now), a => a.Id, cancellationToken);
        var allAppointments = await _appointmentRepository.FindCollectionAsync(
            new ServiceAppointmentsSpecification(serviceId), a => a.Id, cancellationToken);
        var openRequests = await _entryRepository.FindCollectionAsync(new ServiceOpenWaitlistSpecification(serviceId), e => e.Id, cancellationToken);

        return new ServiceReferencesResponse
        {
            OpenRequests = openRequests.Count,
            FutureAppointments = futureAppointments.Count,
            HistoryAppointments = allAppointments.Count - futureAppointments.Count,
        };
    }

    /// <inheritdoc />
    public async Task CleanupServiceAsync(int serviceId, CancellationToken cancellationToken = default)
    {
        var futureAppointments = await _appointmentRepository.FindCollectionAsync(
            new ServiceFutureAppointmentsSpecification(serviceId, _clock.Now), a => a.Id, cancellationToken);
        if (futureAppointments.Count > 0)
        {
            throw new ConflictException(
                $"На услугу есть действующие записи в будущем ({futureAppointments.Count}) — сначала отмените или перенесите их.");
        }

        var requests = await _entryRepository.GetCollectionAsync(new ServiceOpenWaitlistSpecification(serviceId, forUpdate: true), cancellationToken);
        _entryRepository.RemoveRange(requests);
        await _entryRepository.SaveChangesAsync(cancellationToken);
    }
}
