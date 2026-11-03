using Microsoft.Extensions.Configuration;

namespace Shared.Persistence.Configuration;

public static class ConfigurationExtensions
{
    /// <summary>
    /// Строка подключения из секции ConnectionStrings.
    /// Пустая строка считается незаданной (в appsettings.json пустые значения — заглушки).
    /// </summary>
    /// <exception cref="InvalidOperationException">Строка подключения не задана или пуста.</exception>
    public static string GetRequiredConnectionString(this IConfiguration configuration, string name)
    {
        var connectionString = configuration.GetConnectionString(name);
        if (string.IsNullOrWhiteSpace(connectionString))
        {
            throw new InvalidOperationException(
                $"Строка подключения 'ConnectionStrings:{name}' не задана. " +
                $"Задайте её в appsettings.Development.json или переменной окружения ConnectionStrings__{name}.");
        }

        return connectionString;
    }
}
