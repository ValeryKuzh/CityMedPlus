using Amazon.Runtime;
using Amazon.S3;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace Shared.Storage.DI;

public static class DependencyInjection
{
    /// <summary>
    /// Регистрирует <see cref="IFileStorage"/> поверх S3-совместимого хранилища (MinIO, Yandex Object Storage, AWS S3).
    /// Настройки — секция <see cref="S3StorageOptions.SectionName"/>.
    /// </summary>
    /// <param name="services">Коллекция сервисов DI.</param>
    /// <param name="configuration">Конфигурация приложения.</param>
    /// <exception cref="InvalidOperationException">Не заданы обязательные настройки хранилища.</exception>
    public static IServiceCollection AddS3FileStorage(this IServiceCollection services, IConfiguration configuration)
    {
        var section = configuration.GetSection(S3StorageOptions.SectionName);
        var options = section.Get<S3StorageOptions>() ?? new S3StorageOptions();
        EnsureValid(options);

        services.Configure<S3StorageOptions>(section);

        services.AddSingleton<IAmazonS3>(_ => new AmazonS3Client(
            new BasicAWSCredentials(options.AccessKey, options.SecretKey),
            new AmazonS3Config
            {
                ServiceURL = options.ServiceUrl,
                AuthenticationRegion = options.Region,
                ForcePathStyle = options.ForcePathStyle,
                // Новые проверки целостности SDK v4 поддерживают не все S3-совместимые хранилища
                RequestChecksumCalculation = RequestChecksumCalculation.WHEN_REQUIRED,
                ResponseChecksumValidation = ResponseChecksumValidation.WHEN_REQUIRED,
            }));

        services.AddSingleton<IFileStorage, S3FileStorage>();
        services.AddHostedService<S3BucketInitializer>();

        return services;
    }

    private static void EnsureValid(S3StorageOptions options)
    {
        var missing = new List<string>();
        if (string.IsNullOrWhiteSpace(options.ServiceUrl)) missing.Add(nameof(options.ServiceUrl));
        if (string.IsNullOrWhiteSpace(options.PublicBaseUrl)) missing.Add(nameof(options.PublicBaseUrl));
        if (string.IsNullOrWhiteSpace(options.Bucket)) missing.Add(nameof(options.Bucket));
        if (string.IsNullOrWhiteSpace(options.AccessKey)) missing.Add(nameof(options.AccessKey));
        if (string.IsNullOrWhiteSpace(options.SecretKey)) missing.Add(nameof(options.SecretKey));

        if (missing.Count > 0)
        {
            var section = S3StorageOptions.SectionName;
            throw new InvalidOperationException(
                $"Не заданы настройки файлового хранилища: {string.Join(", ", missing.Select(name => $"{section}:{name}"))}. " +
                $"Задайте их в appsettings.Development.json или переменных окружения {section}__<Имя>.");
        }
    }
}
