using Catalog.Application;
using Catalog.Persistence;
using Shared.Web.Hosting;

namespace Catalog.API;

public class Program
{
    public static async Task Main(string[] args)
    {
        var builder = WebApplication.CreateBuilder(args);

        builder.Services.AddCatalogApplication();
        builder.Services.AddCatalogPersistence(builder.Configuration);

        builder.AddAppServiceDefaults(new AppServiceInfo(
            "Catalog API",
            "Каталог услуг клиники: направления, услуги с ценами, прайс-лист. Чтение открыто всем; изменение — менеджерам и администраторам (JWT из Identity API)."));

        var app = builder.Build();

        if (app.ShouldApplyMigrationsOnStartup())
        {
            await app.Services.ApplyCatalogMigrationsAsync();
        }

        if (app.ShouldSeedDemoData())
        {
            await app.Services.SeedCatalogDemoDataAsync();
        }

        app.UseAppServiceDefaults();
        app.MapAppServiceDefaults();

        await app.RunAsync();
    }
}
