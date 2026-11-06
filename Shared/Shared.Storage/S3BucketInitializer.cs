using Amazon.S3;
using Amazon.S3.Model;
using Amazon.S3.Util;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;

namespace Shared.Storage;

/// <summary>
/// При старте приложения создаёт бакет (если его нет) и открывает файлы на публичное чтение.
/// Работает только при <see cref="S3StorageOptions.InitializeBucket"/> = true.
/// Ошибка не роняет сервис: хранилище может подняться позже, а остальной API работает и без него.
/// </summary>
internal sealed class S3BucketInitializer : IHostedService
{
    private const int MaxAttempts = 5;
    private static readonly TimeSpan RetryDelay = TimeSpan.FromSeconds(3);

    private readonly IAmazonS3 _s3;
    private readonly S3StorageOptions _options;
    private readonly ILogger<S3BucketInitializer> _logger;

    public S3BucketInitializer(IAmazonS3 s3, IOptions<S3StorageOptions> options, ILogger<S3BucketInitializer> logger)
    {
        _s3 = s3;
        _options = options.Value;
        _logger = logger;
    }

    public async Task StartAsync(CancellationToken cancellationToken)
    {
        if (!_options.InitializeBucket)
        {
            return;
        }

        for (var attempt = 1; attempt <= MaxAttempts; attempt++)
        {
            try
            {
                await EnsureBucketAsync(cancellationToken);
                _logger.LogInformation("Бакет {Bucket} готов, файлы доступны на чтение всем", _options.Bucket);
                return;
            }
            catch (Exception ex) when (ex is AmazonS3Exception or HttpRequestException && attempt < MaxAttempts)
            {
                _logger.LogWarning("Хранилище недоступно (попытка {Attempt} из {Max}): {Message}", attempt, MaxAttempts, ex.Message);
                await Task.Delay(RetryDelay, cancellationToken);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Не удалось подготовить бакет {Bucket} — загрузка файлов работать не будет", _options.Bucket);
                return;
            }
        }
    }

    public Task StopAsync(CancellationToken cancellationToken) => Task.CompletedTask;

    private async Task EnsureBucketAsync(CancellationToken ct)
    {
        if (!await AmazonS3Util.DoesS3BucketExistV2Async(_s3, _options.Bucket))
        {
            await _s3.PutBucketAsync(new PutBucketRequest { BucketName = _options.Bucket }, ct);
        }

        // Анонимное чтение объектов: сайт отдаёт фото по прямой ссылке. Листинг бакета не открываем.
        var policy = $$"""
            {
              "Version": "2012-10-17",
              "Statement": [{
                "Effect": "Allow",
                "Principal": { "AWS": ["*"] },
                "Action": ["s3:GetObject"],
                "Resource": ["arn:aws:s3:::{{_options.Bucket}}/*"]
              }]
            }
            """;

        await _s3.PutBucketPolicyAsync(new PutBucketPolicyRequest { BucketName = _options.Bucket, Policy = policy }, ct);
    }
}
