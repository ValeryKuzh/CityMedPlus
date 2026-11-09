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
            "Запись на приём: расписание смен по кабинетам, свободное время, заявки с сайта и записи, которые оформляют менеджеры. Без входа доступны только отправка заявки (POST /api/waitlist, с лимитом запросов и защитой от ботов) и примерная загрузка специалиста по дням (GET /api/availability: свободно, мало, занято, без данных пациентов); остальное (в том числе сводка для главной страницы админки, GET /api/analytics/overview) — менеджерам и администраторам (JWT из Identity API), в том числе удаление закрытых заявок и отменённых записей и очистка зависимостей перед удалением специалиста или услуги (/api/references)."));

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
