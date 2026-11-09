using System.Text.Json;
using Content.Application.Contacts;
using Content.Application.Contacts.Specifications;
using Content.Application.Pages.Interfaces;
using Content.Application.Pages.Validation;
using Content.Contracts.Pages;
using Content.Domain.Entities;
using Shared.Persistence;

namespace Content.Application.Pages.Services;

internal class PagesService : IPagesService
{
    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web);

    private readonly IRepository<DbSiteSetting> _settingRepository;

    public PagesService(IRepository<DbSiteSetting> settingRepository)
    {
        _settingRepository = settingRepository;
    }

    /// <inheritdoc />
    public Task<AboutPage> GetAboutAsync(CancellationToken cancellationToken = default) =>
        GetAsync(SiteSettingKeys.AboutPage, DefaultPages.About, cancellationToken);

    /// <inheritdoc />
    public Task<InsurancePage> GetInsuranceAsync(CancellationToken cancellationToken = default) =>
        GetAsync(SiteSettingKeys.InsurancePage, DefaultPages.Insurance, cancellationToken);

    /// <inheritdoc />
    public Task<AboutPage> SaveAboutAsync(AboutPage request, CancellationToken cancellationToken = default) =>
        SaveAsync(SiteSettingKeys.AboutPage, PagesValidator.Normalize(request), cancellationToken);

    /// <inheritdoc />
    public Task<InsurancePage> SaveInsuranceAsync(InsurancePage request, CancellationToken cancellationToken = default) =>
        SaveAsync(SiteSettingKeys.InsurancePage, PagesValidator.Normalize(request), cancellationToken);

    private async Task<T> GetAsync<T>(string key, T fallback, CancellationToken cancellationToken)
        where T : class
    {
        var json = await _settingRepository.FindAsync(
            new SiteSettingByKeySpecification(key),
            s => s.Json,
            cancellationToken);

        return json is null
            ? fallback
            : JsonSerializer.Deserialize<T>(json, JsonOptions) ?? fallback;
    }

    private async Task<T> SaveAsync<T>(string key, T page, CancellationToken cancellationToken)
    {
        var json = JsonSerializer.Serialize(page, JsonOptions);

        var setting = await _settingRepository.GetAsync(
            new SiteSettingByKeySpecification(key, forUpdate: true),
            cancellationToken);

        if (setting is null)
        {
            await _settingRepository.AddAsync(
                new DbSiteSetting { Key = key, Json = json, UpdatedAtUtc = DateTime.UtcNow },
                cancellationToken);
        }
        else
        {
            setting.Json = json;
            setting.UpdatedAtUtc = DateTime.UtcNow;
        }

        await _settingRepository.SaveChangesAsync(cancellationToken);

        return page;
    }
}
