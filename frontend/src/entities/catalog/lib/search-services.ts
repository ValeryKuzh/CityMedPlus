import type { IMedicalService } from '../model/medical-service';

/**
 * Поиск по каталогу на клиенте: по названию услуги и направления, без учёта регистра и «ё».
 * Все слова запроса должны встретиться — «узи почек» найдёт «УЗИ почек и надпочечников».
 */
export function searchServices(services: IMedicalService[], query: string): IMedicalService[] {
    const normalize = (value: string) => value.toLowerCase().replace(/ё/g, 'е');
    const words = normalize(query).split(/\s+/).filter(Boolean);
    if (words.length === 0) return services;

    return services.filter((service) => {
        const haystack = normalize(`${service.title} ${service.directionTitle}`);
        return words.every((word) => haystack.includes(word));
    });
}
