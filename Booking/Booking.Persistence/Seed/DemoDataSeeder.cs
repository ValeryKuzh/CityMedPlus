using Booking.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace Booking.Persistence.Seed;

/// <summary>
/// Демо-данные для разработки: кабинеты двух помещений и смены демо-специалистов Doctor-сервиса
/// (1 — терапевт, 2 — кардиолог, 3 — невролог, 4 — гинеколог, 5 — стоматолог) на две недели вперёд.
/// Добавляются только в пустую БД.
/// </summary>
internal static class DemoDataSeeder
{
    public static async Task SeedAsync(BookingDbContext context, ILogger logger, CancellationToken cancellationToken)
    {
        if (await context.Rooms.AnyAsync(cancellationToken))
        {
            return;
        }

        var cabinet1 = new DbRoom { LocationId = "room-52", Title = "Кабинет 1", IsActive = true };
        var cabinet2 = new DbRoom { LocationId = "room-52", Title = "Кабинет 2", IsActive = true };
        var cabinet3 = new DbRoom { LocationId = "room-53", Title = "Кабинет 3", IsActive = true };
        var cabinet4 = new DbRoom { LocationId = "room-53", Title = "Кабинет 4", IsActive = true };
        var xray = new DbRoom { LocationId = "room-53", Title = "Рентген-кабинет", IsActive = true };
        context.Rooms.AddRange(cabinet1, cabinet2, cabinet3, cabinet4, xray);

        // (специалист, кабинет, начало, конец, работает в субботу)
        var plan = new (int DoctorId, DbRoom Room, int From, int To, bool Saturday)[]
        {
            (1, cabinet1, 8, 14, false),
            (2, cabinet1, 14, 20, false),
            (3, cabinet3, 9, 15, false),
            (4, cabinet2, 10, 16, true),
            (5, cabinet4, 8, 14, true),
        };

        // Кабинет у специалиста постоянный — закрепляем тот, где он работает по плану
        foreach (var (doctorId, room, _, _, _) in plan)
        {
            context.DoctorRooms.Add(new DbDoctorRoom { DoctorId = doctorId, Room = room });
        }

        var today = DateOnly.FromDateTime(DateTime.UtcNow.AddHours(3));
        for (var day = today; day < today.AddDays(14); day = day.AddDays(1))
        {
            if (day.DayOfWeek == DayOfWeek.Sunday)
            {
                continue;
            }

            foreach (var (doctorId, room, from, to, saturday) in plan)
            {
                if (day.DayOfWeek == DayOfWeek.Saturday && !saturday)
                {
                    continue;
                }

                context.Shifts.Add(new DbShift
                {
                    DoctorId = doctorId,
                    Room = room,
                    StartAt = day.ToDateTime(new TimeOnly(from, 0)),
                    EndAt = day.ToDateTime(new TimeOnly(saturday && day.DayOfWeek == DayOfWeek.Saturday ? Math.Min(to, from + 4) : to, 0)),
                });
            }
        }

        await context.SaveChangesAsync(cancellationToken);
        logger.LogInformation("Добавлены демо-кабинеты, закрепления и смены.");
    }
}
