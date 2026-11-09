using Content.Contracts.Contacts;

namespace Content.Application.Contacts;

/// <summary>
/// Контакты по умолчанию: настоящие данные клиники, их отдаёт сервис во всех окружениях,
/// пока администратор ничего не сохранил.
/// </summary>
internal static class DefaultContacts
{
    public static readonly ClinicInfo Value = new()
    {
        City = "г. Дзержинск",
        Street = "ул. 2-я Ленинская, 21",
        Coordinates = new Coordinates { Lat = 53.681951, Lon = 27.125609 },
        Landmarks =
        [
            "Через дорогу — школа № 2",
            "Рядом парк аттракционов",
        ],
        Email = "info@citymedplus.by",
        Hours = "Пн–Вс: 7:00–22:00",
        Locations =
        [
            new ClinicLocation
            {
                Id = "room-52",
                Index = 1,
                Title = "Помещение 52",
                ShortTitle = "пом. 52",
                Hours = "Пн–Вс: 7:00–22:00",
                Phones =
                [
                    new LocationPhone { Number = "+375 (1716) 0-00-00", Kind = PhoneKind.City },
                    new LocationPhone
                    {
                        Number = "+375 (29) 000-00-00",
                        Kind = PhoneKind.Mobile,
                        Messengers = [Messenger.Viber, Messenger.Telegram, Messenger.Whatsapp],
                    },
                ],
            },
            new ClinicLocation
            {
                Id = "room-53",
                Index = 2,
                IsMain = true,
                Title = "Помещение 53",
                ShortTitle = "пом. 53",
                Hours = "Пн–Сб: 8:00–20:00",
                Phones =
                [
                    new LocationPhone { Number = "+375 (1716) 0-00-02", Kind = PhoneKind.City },
                    new LocationPhone
                    {
                        Number = "+375 (33) 000-00-02",
                        Kind = PhoneKind.Mobile,
                        Messengers = [Messenger.Viber, Messenger.Telegram, Messenger.Whatsapp],
                    },
                ],
            },
        ],
        Socials =
        [
            new SocialLink { Network = "instagram", Url = "https://instagram.com/", Label = "Instagram" },
            new SocialLink { Network = "telegram", Url = "https://t.me/", Label = "Telegram" },
            new SocialLink { Network = "viber", Url = "https://www.viber.com/", Label = "Viber" },
        ],
    };
}
