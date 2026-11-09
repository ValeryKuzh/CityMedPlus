using System.Text.Json;
using Content.Application.Contacts.Interfaces;
using Content.Application.Contacts.Specifications;
using Content.Application.Contacts.Validation;
using Content.Contracts.Contacts;
using Content.Domain.Entities;
using Shared.Persistence;

namespace Content.Application.Contacts.Services;

internal class ContactsService : IContactsService
{
    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web);

    private readonly IRepository<DbSiteSetting> _settingRepository;

    public ContactsService(IRepository<DbSiteSetting> settingRepository)
    {
        _settingRepository = settingRepository;
    }

    /// <inheritdoc />
    public async Task<ClinicInfo> GetAsync(CancellationToken cancellationToken = default)
    {
        var json = await _settingRepository.FindAsync(
            new SiteSettingByKeySpecification(SiteSettingKeys.Contacts),
            s => s.Json,
            cancellationToken);

        return json is null
            ? DefaultContacts.Value
            : JsonSerializer.Deserialize<ClinicInfo>(json, JsonOptions) ?? DefaultContacts.Value;
    }

    /// <inheritdoc />
    public async Task<ClinicInfo> SaveAsync(ClinicInfo request, CancellationToken cancellationToken = default)
    {
        var contacts = ContactsValidator.Normalize(request);
        var json = JsonSerializer.Serialize(contacts, JsonOptions);

        var setting = await _settingRepository.GetAsync(
            new SiteSettingByKeySpecification(SiteSettingKeys.Contacts, forUpdate: true),
            cancellationToken);

        if (setting is null)
        {
            await _settingRepository.AddAsync(
                new DbSiteSetting { Key = SiteSettingKeys.Contacts, Json = json, UpdatedAtUtc = DateTime.UtcNow },
                cancellationToken);
        }
        else
        {
            setting.Json = json;
            setting.UpdatedAtUtc = DateTime.UtcNow;
        }

        await _settingRepository.SaveChangesAsync(cancellationToken);

        return contacts;
    }
}
