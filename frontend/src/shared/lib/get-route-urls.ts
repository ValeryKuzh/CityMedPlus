interface IGeoPoint {
    lat: number;
    lon: number;
}

/** Ссылки «Построить маршрут» до точки: Яндекс.Карты в нужном режиме и Google Карты. */
export function getRouteUrls({ lat, lon }: IGeoPoint) {
    const yandex = (mode: 'pd' | 'auto' | 'mt') => `https://yandex.by/maps/?rtext=~${lat},${lon}&rtt=${mode}`;

    return {
        walk: yandex('pd'),
        car: yandex('auto'),
        transit: yandex('mt'),
        google: `https://www.google.com/maps/dir/?api=1&destination=${lat},${lon}`,
    };
}

/** Статичная картинка Яндекс.Карты с меткой (без API-ключа). Максимум 650×450 — крупнее не растягивать, будет мыло. */
export function getStaticMapUrl({ lat, lon }: IGeoPoint, zoom = 17) {
    return `https://static-maps.yandex.ru/1.x/?ll=${lon},${lat}&z=${zoom}&l=map&size=650,450&lang=ru_RU&pt=${lon},${lat},pm2gnl`;
}

/** Яндекс.Карты на этой точке (в новой вкладке; на телефоне — приложение). */
export function getYandexMapUrl({ lat, lon }: IGeoPoint, zoom = 17) {
    return `https://yandex.by/maps/?pt=${lon},${lat}&z=${zoom}&l=map`;
}
