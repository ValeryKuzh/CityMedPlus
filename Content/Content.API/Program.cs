using Content.Application;
using Content.Persistence;
using Shared.Storage.DI;
using Shared.Web.Hosting;

namespace Content.API;

public class Program
{
    public static async Task Main(string[] args)
    {
        var builder = WebApplication.CreateBuilder(args);

        builder.Services.AddContentApplication();
        builder.Services.AddContentPersistence(builder.Configuration);
        builder.Services.AddS3FileStorage(builder.Configuration);

        builder.AddAppServiceDefaults(new AppServiceInfo(
            "Content API",
            "Контент сайта: контакты клиники и новости. Чтение открыто всем; изменение — менеджерам и администраторам (JWT из Identity API)."));

        var app = builder.Build();

        if (app.ShouldApplyMigrationsOnStartup())
        {
            await app.Services.ApplyContentMigrationsAsync();
        }

        if (app.ShouldSeedDemoData())
        {
            await app.Services.SeedContentDemoDataAsync();
        }

        app.UseAppServiceDefaults();
        app.MapAppServiceDefaults();

        await app.RunAsync();
    }
}
