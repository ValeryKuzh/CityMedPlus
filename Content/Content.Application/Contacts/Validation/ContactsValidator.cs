using System.Text.RegularExpressions;
using Content.Contracts.Contacts;
using Shared.Application.Exceptions;

namespace Content.Application.Contacts.Validation;

/// <summary>
/// Проверка и нормализация документа контактов. Собирает все ошибки сразу (поле → сообщения),
/// чтобы админка подсветила их одним ответом. Идентификаторы помещений не переписываются:
/// на них ссылаются кабинеты сервиса записи.
/// </summary>
internal static partial class ContactsValidator
{
    private const int MaxLandmarks = 10;
    private const int MaxLocations = 10;
    private const int MaxPhones = 6;
    private const int MaxSocials = 10;

    [GeneratedRegex("^[a-z0-9-]{1,32}$")]
    private static partial Regex LocationId();

    [GeneratedRegex(@"^[^@\s]+@[^@\s]+\.[^@\s.]+$")]
    private static partial Regex Email();

    /// <exception cref="ValidationException">Есть хотя бы одна ошибка.</exception>
    public static ClinicInfo Normalize(ClinicInfo request)
    {
        ArgumentNullException.ThrowIfNull(request);

        var errors = new Dictionary<string, List<string>>();

        var city = Text(request.City, "city", 200, errors);
        var street = Text(request.Street, "street", 200, errors);
        var hours = Text(request.Hours, "hours", 200, errors);
        var email = Text(request.Email, "email", 200, errors);
        if (email.Length > 0 && !Email().IsMatch(email))
        {
            Add(errors, "email", "Укажите корректный адрес электронной почты.");
        }

        var coordinates = request.Coordinates ?? new Coordinates();
        if (double.IsNaN(coordinates.Lat) || coordinates.Lat is < -90 or > 90)
        {
            Add(errors, "coordinates.lat", "Широта должна быть от -90 до 90.");
        }

        if (double.IsNaN(coordinates.Lon) || coordinates.Lon is < -180 or > 180)
        {
            Add(errors, "coordinates.lon", "Долгота должна быть от -180 до 180.");
        }

        var landmarks = Landmarks(request.Landmarks, errors);
        var locations = Locations(request.Locations, errors);
        var socials = Socials(request.Socials, errors);

        if (errors.Count > 0)
        {
            throw new ValidationException(errors.ToDictionary(e => e.Key, e => e.Value.ToArray()));
        }

        return new ClinicInfo
        {
            City = city,
            Street = street,
            Coordinates = coordinates,
            Landmarks = landmarks,
            Email = email,
            Hours = hours,
            Locations = locations,
            Socials = socials,
        };
    }

    private static List<string> Landmarks(IReadOnlyList<string>? landmarks, Dictionary<string, List<string>> errors)
    {
        var result = new List<string>();
        if (landmarks is null)
        {
            return result;
        }

        if (landmarks.Count > MaxLandmarks)
        {
            Add(errors, "landmarks", $"Ориентиров не больше {MaxLandmarks}.");
        }

        for (var i = 0; i < landmarks.Count; i++)
        {
            var landmark = landmarks[i]?.Trim() ?? "";
            if (landmark.Length == 0)
            {
                continue;
            }

            if (landmark.Length > 200)
            {
                Add(errors, $"landmarks[{i}]", "Ориентир не длиннее 200 символов.");
            }

            result.Add(landmark);
        }

        return result;
    }

    private static List<ClinicLocation> Locations(IReadOnlyList<ClinicLocation>? locations, Dictionary<string, List<string>> errors)
    {
        var result = new List<ClinicLocation>();
        if (locations is null || locations.Count == 0)
        {
            Add(errors, "locations", "Нужно указать хотя бы одно помещение.");
            return result;
        }

        if (locations.Count > MaxLocations)
        {
            Add(errors, "locations", $"Помещений не больше {MaxLocations}.");
        }

        var mainCount = locations.Count(l => l is { IsMain: true });
        if (mainCount > 1)
        {
            Add(errors, "locations", "Главным может быть только одно помещение.");
        }

        var seenIds = new HashSet<string>();
        for (var i = 0; i < locations.Count; i++)
        {
            var location = locations[i];
            if (location is null)
            {
                Add(errors, $"locations[{i}]", "Помещение не заполнено.");
                continue;
            }

            var path = $"locations[{i}]";
            var id = location.Id?.Trim() ?? "";
            if (!LocationId().IsMatch(id))
            {
                Add(errors, $"{path}.id", "Идентификатор: латиница в нижнем регистре, цифры и дефисы, до 32 символов.");
            }
            else if (!seenIds.Add(id))
            {
                Add(errors, $"{path}.id", $"Идентификатор «{id}» повторяется.");
            }

            var note = location.Note?.Trim();
            if (note?.Length > 500)
            {
                Add(errors, $"{path}.note", "Пояснение не длиннее 500 символов.");
            }

            result.Add(new ClinicLocation
            {
                Id = id,
                Index = i + 1,
                Title = Text(location.Title, $"{path}.title", 100, errors),
                ShortTitle = Text(location.ShortTitle, $"{path}.shortTitle", 100, errors),
                Hours = Text(location.Hours, $"{path}.hours", 200, errors),
                IsMain = location.IsMain,
                Note = string.IsNullOrEmpty(note) ? null : note,
                Phones = Phones(location.Phones, path, errors),
            });
        }

        if (mainCount == 0 && result.Count > 0)
        {
            result[0] = result[0] with { IsMain = true };
        }

        return result;
    }

    private static List<LocationPhone> Phones(IReadOnlyList<LocationPhone>? phones, string locationPath, Dictionary<string, List<string>> errors)
    {
        var result = new List<LocationPhone>();
        if (phones is null || phones.Count == 0)
        {
            Add(errors, $"{locationPath}.phones", "У помещения должен быть хотя бы один телефон.");
            return result;
        }

        if (phones.Count > MaxPhones)
        {
            Add(errors, $"{locationPath}.phones", $"Телефонов у помещения не больше {MaxPhones}.");
        }

        for (var i = 0; i < phones.Count; i++)
        {
            var phone = phones[i];
            var path = $"{locationPath}.phones[{i}]";
            if (phone is null)
            {
                Add(errors, path, "Телефон не заполнен.");
                continue;
            }

            if (!Enum.IsDefined(phone.Kind))
            {
                Add(errors, $"{path}.kind", "Тип телефона: city (городской) или mobile (мобильный).");
            }

            var messengers = phone.Messengers?.Distinct().ToList();
            if (messengers?.Any(m => !Enum.IsDefined(m)) == true)
            {
                Add(errors, $"{path}.messengers", "Мессенджеры: viber, telegram, whatsapp.");
            }

            result.Add(new LocationPhone
            {
                Number = Text(phone.Number, $"{path}.number", 40, errors),
                Kind = phone.Kind,
                Messengers = messengers is { Count: > 0 } ? messengers : null,
            });
        }

        return result;
    }

    private static List<SocialLink> Socials(IReadOnlyList<SocialLink>? socials, Dictionary<string, List<string>> errors)
    {
        var result = new List<SocialLink>();
        if (socials is null)
        {
            return result;
        }

        if (socials.Count > MaxSocials)
        {
            Add(errors, "socials", $"Соцсетей не больше {MaxSocials}.");
        }

        for (var i = 0; i < socials.Count; i++)
        {
            var social = socials[i];
            var path = $"socials[{i}]";
            if (social is null)
            {
                Add(errors, path, "Ссылка не заполнена.");
                continue;
            }

            var url = Text(social.Url, $"{path}.url", 500, errors);
            if (url.Length > 0 && !IsHttpUrl(url))
            {
                Add(errors, $"{path}.url", "Укажите полную ссылку, начинающуюся с http:// или https://.");
            }

            result.Add(new SocialLink
            {
                Network = Text(social.Network, $"{path}.network", 50, errors),
                Url = url,
                Label = Text(social.Label, $"{path}.label", 100, errors),
            });
        }

        return result;
    }

    private static bool IsHttpUrl(string value) =>
        Uri.TryCreate(value, UriKind.Absolute, out var uri) && uri.Scheme is "http" or "https";

    /// <summary>Строка без пробелов по краям; пустая и слишком длинная — ошибки поля.</summary>
    private static string Text(string? value, string field, int maxLength, Dictionary<string, List<string>> errors)
    {
        var text = value?.Trim() ?? "";
        if (text.Length == 0)
        {
            Add(errors, field, "Поле не может быть пустым.");
        }
        else if (text.Length > maxLength)
        {
            Add(errors, field, $"Не длиннее {maxLength} символов.");
        }

        return text;
    }

    private static void Add(Dictionary<string, List<string>> errors, string field, string message)
    {
        if (!errors.TryGetValue(field, out var list))
        {
            errors[field] = list = [];
        }

        list.Add(message);
    }
}
