using Doctor.Application;
using Doctor.Persistence;
using Shared.Storage.DI;
using Shared.Web.Hosting;

namespace Doctor.API;

public class Program
{
    public static async Task Main(string[] args)
    {
        var builder = WebApplication.CreateBuilder(args);

        builder.Services.AddDoctorApplication();
        builder.Services.AddDoctorPersistence(builder.Configuration);
        builder.Services.AddS3FileStorage(builder.Configuration);

        builder.AddAppServiceDefaults(new AppServiceInfo(
            "Doctor API",
            "Врачи и специальности клиники. Чтение открыто всем; изменение — менеджерам и администраторам (JWT из Identity API)."));

        var app = builder.Build();

        if (app.ShouldApplyMigrationsOnStartup())
        {
            await app.Services.ApplyDoctorMigrationsAsync();
        }

        if (app.ShouldSeedDemoData())
        {
            await app.Services.SeedDoctorDemoDataAsync();
        }

        app.UseAppServiceDefaults();
        app.MapAppServiceDefaults();

        await app.RunAsync();
    }
}
