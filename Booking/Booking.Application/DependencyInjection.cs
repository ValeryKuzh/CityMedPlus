using Booking.Application.Analytics.Interfaces;
using Booking.Application.Analytics.Services;
using Booking.Application.Appointments.Interfaces;
using Booking.Application.Appointments.Services;
using Booking.Application.Availability.Interfaces;
using Booking.Application.Availability.Services;
using Booking.Application.Common;
using Booking.Application.References.Interfaces;
using Booking.Application.References.Services;
using Booking.Application.Rooms.Interfaces;
using Booking.Application.Rooms.Services;
using Booking.Application.Scheduling;
using Booking.Application.Shifts.Interfaces;
using Booking.Application.Shifts.Services;
using Booking.Application.Slots.Interfaces;
using Booking.Application.Slots.Services;
using Booking.Application.Waitlist.Interfaces;
using Booking.Application.Waitlist.Services;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;

namespace Booking.Application;

/// <summary>
/// Регистрация слоя Application.
/// </summary>
public static class DependencyInjection
{
    /// <summary>
    /// Регистрирует правила записи (секция "Booking"), часы клиники и сервисы бизнес-логики.
    /// </summary>
    public static IServiceCollection AddBookingApplication(this IServiceCollection services, IConfiguration configuration)
    {
        services.Configure<BookingOptions>(configuration.GetSection(BookingOptions.SectionName));
        services.TryAddSingleton(TimeProvider.System);
        services.AddSingleton<IClinicClock, ClinicClock>();

        // Scoped — в рамках HTTP-запроса, вместе с DbContext, через который работают репозитории
        services.AddScoped<SlotFinder>();
        services.AddScoped<WaitlistMatcher>();
        services.AddScoped<IRoomService, RoomService>();
        services.AddScoped<IDoctorRoomService, DoctorRoomService>();
        services.AddScoped<IShiftService, ShiftService>();
        services.AddScoped<ISlotService, SlotService>();
        services.AddScoped<IAppointmentService, AppointmentService>();
        services.AddScoped<IWaitlistService, WaitlistService>();
        services.AddScoped<IAvailabilityService, AvailabilityService>();
        services.AddScoped<IReferencesService, ReferencesService>();
        services.AddScoped<IAnalyticsService, AnalyticsService>();

        return services;
    }
}
