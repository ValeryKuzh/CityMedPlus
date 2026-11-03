using Identity.API.RateLimiting;
using Identity.Application;
using Identity.Application.Users.Interfaces;
using Identity.Infrastructure;
using Identity.Persistence;
using Shared.Web.Hosting;

namespace Identity.API;

public class Program
{
    public static async Task Main(string[] args)
    {
        var builder = WebApplication.CreateBuilder(args);

        builder.Services.AddIdentityApplication();
        builder.Services.AddIdentityInfrastructure(builder.Configuration);
        builder.Services.AddIdentityPersistence(builder.Configuration);

        builder.AddAppServiceDefaults(new AppServiceInfo(
            "Identity API",
            "Вход сотрудников клиники, сессии (JWT + refresh-токены) и управление учётными записями."));
        builder.Services.AddAuthRateLimiting();

        var app = builder.Build();

        if (app.ShouldApplyMigrationsOnStartup())
        {
            await app.Services.ApplyIdentityMigrationsAsync();
        }

        await EnsureBootstrapAdministratorAsync(app);

        app.UseAppServiceDefaults();
        app.UseRateLimiter();
        app.MapAppServiceDefaults();

        await app.RunAsync();
    }

    /// <summary>
    /// Создаёт первого администратора из Identity:BootstrapAdministrator, если пользователей ещё нет.
    /// </summary>
    private static async Task EnsureBootstrapAdministratorAsync(WebApplication app)
    {
        var admin = app.Configuration.GetSection("Identity:BootstrapAdministrator");
        var email = admin["Email"];
        var password = admin["Password"];
        if (string.IsNullOrWhiteSpace(email) || string.IsNullOrWhiteSpace(password))
        {
            return;
        }

        await using var scope = app.Services.CreateAsyncScope();
        var bootstrapper = scope.ServiceProvider.GetRequiredService<IAdministratorBootstrapper>();
        if (await bootstrapper.EnsureAdministratorAsync(email, password, admin["FullName"] ?? "Администратор"))
        {
            app.Logger.LogInformation("Создан первый администратор {Email}. Смените его пароль после входа.", email);
        }
    }
}
