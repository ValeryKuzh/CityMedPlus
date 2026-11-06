import type { ClinicInfo } from './clinic-info';

// Временные данные, пока нет API контактов.
// TODO: заменить номера-заглушки и ссылки на соцсети реальными.
export const CLINIC: ClinicInfo = {
    city: 'г. Дзержинск',
    street: 'ул. 2-я Ленинская, 21',
    // Так этот адрес определяют Яндекс.Карты
    coordinates: { lat: 53.681951, lon: 27.125609 },
    // Ориентиры взяты со схемы Яндекс.Карт вокруг дома
    landmarks: [
        'Через дорогу — школа № 2',
        'Рядом парк аттракционов',
    ],
    email: 'info@citymedplus.by',
    hours: 'Пн–Вс: 7:00–22:00',
    locations: [
        {
            id: 'room-52',
            index: 1,
            title: 'Помещение 52',
            shortTitle: 'пом. 52',
            hours: 'Пн–Вс: 7:00–22:00',
            phones: [
                { number: '+375 (1716) 0-00-00', kind: 'city' },
                { number: '+375 (29) 000-00-00', kind: 'mobile', messengers: ['viber', 'telegram', 'whatsapp'] },
            ],
        },
        {
            id: 'room-53',
            index: 2,
            isMain: true,
            title: 'Помещение 53',
            shortTitle: 'пом. 53',
            hours: 'Пн–Сб: 8:00–20:00',
            phones: [
                { number: '+375 (1716) 0-00-02', kind: 'city' },
                { number: '+375 (33) 000-00-02', kind: 'mobile', messengers: ['viber', 'telegram', 'whatsapp'] },
            ],
        },
    ],
    socials: [
        { network: 'instagram', url: 'https://instagram.com/', label: 'Instagram' },
        { network: 'telegram', url: 'https://t.me/', label: 'Telegram' },
        { network: 'viber', url: 'https://www.viber.com/', label: 'Viber' },
    ],
};

/** Номер, который показываем крупно, когда место есть только для одного, — городской главного помещения. */
export const MAIN_PHONE = (CLINIC.locations.find((location) => location.isMain) ?? CLINIC.locations[0]).phones[0];
