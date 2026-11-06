using Booking.API.RateLimiting;
using Booking.Application;
using Booking.Infrastructure;
using Booking.Persistence;
using Shared.Web.Hosting;

namespace Booking.API;

public class Program
{
    public static async Task Main(string[] args)
    {
        var builder = WebApplication.CreateBuilder(args);

        builder.Services.AddBookingApplication(builder.Configuration);
        builder.Services.AddBookingPersistence(builder.Configuration);
        builder.Services.AddBookingInfrastructure(builder.Configuration);
        builder.Services.AddBookingRateLimiting();

        builder.AddAppServiceDefaults(new AppServiceInfo(
            "Booking API",
            "Запись на приём: расписание смен по кабинетам, свободное время, онлайн-запись с лимитами против накруток и лист ожидания. Подбор времени и запись открыты всем; расписание и записи — менеджерам и администраторам (JWT из Identity API)."));

        var app = builder.Build();

        if (app.ShouldApplyMigrationsOnStartup())
        {
            await app.Services.ApplyBookingMigrationsAsync();
        }

        if (app.ShouldSeedDemoData())
        {
            await app.Services.SeedBookingDemoDataAsync();
        }

        app.UseAppServiceDefaults();
        app.UseRateLimiter();
        app.MapAppServiceDefaults();

        await app.RunAsync();
    }
}
