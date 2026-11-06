import type { IPriceListGroup } from '../model/price-list-group';

// Демо-каталог для работы без бэкенда (VITE_USE_MOCKS=true). Направления и страницы собираются из него.

const FASTING = 'Натощак: последний приём пищи — за 8–12 часов, утром можно пить только воду.';

interface IMockDirection {
    id: number;
    title: string;
    slug: string;
    description: string;
    specialtyId: number | null;
    services: [title: string, price: number, preparation?: string, isFrom?: boolean][];
}

// specialtyId совпадают с демо-специальностями врачей (doctor.mocks.ts): направление и специальность — одно и то же
const XRAY = 'Перед снимком снять украшения, очки, съёмные протезы и пирсинг в области головы и шеи.';

const DIRECTIONS: IMockDirection[] = [
    {
        id: 9, title: 'Анализы', slug: 'analizy', specialtyId: 9,
        description: 'Лабораторная диагностика: большинство результатов — на электронную почту на следующий день.',
        services: [['Общий анализ крови', 12, FASTING], ['Биохимический анализ крови', 35, FASTING, true], ['Общий анализ мочи', 8, 'Утренняя порция мочи в стерильном контейнере.']],
    },
    {
        id: 2, title: 'Кардиология', slug: 'kardiologiya', specialtyId: 3,
        description: 'Давление, боли в сердце, нарушения ритма: диагностика и подбор лечения.',
        services: [
            ['Консультация кардиолога', 55],
            ['ЭКГ с расшифровкой', 25, 'Не курить и не пить кофе за 2 часа до исследования.'],
            ['Суточное мониторирование ЭКГ (Холтер)', 90, 'Принять душ накануне — с аппаратом мыться нельзя.'],
        ],
    },
    {
        id: 4, title: 'Неврология', slug: 'nevrologiya', specialtyId: 4,
        description: 'Головные боли, боли в спине, головокружения и нарушения сна.',
        services: [['Консультация невролога', 55], ['Повторная консультация невролога', 40], ['Блокада (без стоимости препарата)', 40, undefined, true]],
    },
    {
        id: 1, title: 'Терапия', slug: 'terapiya', specialtyId: 1,
        description: 'Первичный приём, профилактические осмотры, лечение простуды и хронических заболеваний.',
        services: [['Первичная консультация терапевта', 45], ['Повторная консультация терапевта', 35], ['Оформление медицинской справки', 25]],
    },
    {
        id: 6, title: 'Эндокринология', slug: 'endokrinologiya', specialtyId: 6,
        description: 'Щитовидная железа, сахарный диабет, нарушения обмена веществ.',
        services: [['Консультация эндокринолога', 55], ['Повторная консультация эндокринолога', 40]],
    },
    {
        id: 5, title: 'Гинекология', slug: 'ginekologiya', specialtyId: 5,
        description: 'Профилактические осмотры, планирование беременности, лечение воспалительных заболеваний.',
        services: [
            ['Консультация гинеколога', 55, 'Не в дни менструации. За 2 дня исключить половые контакты, спринцевания и свечи.'],
            ['Мазок на флору', 15, undefined, true],
            ['Кольпоскопия', 45, 'Не в дни менструации.'],
        ],
    },
    {
        id: 7, title: 'Стоматология', slug: 'stomatologiya', specialtyId: 7,
        description: 'Лечение и профилактика: от осмотра и чистки до пломб и удаления зубов.',
        services: [['Консультация стоматолога', 25], ['Профессиональная гигиена полости рта', 90], ['Лечение кариеса с установкой пломбы', 80, undefined, true]],
    },
    {
        id: 3, title: 'Функциональная диагностика', slug: 'funktsionalnaya-diagnostika', specialtyId: 2,
        description: 'УЗИ органов и сосудов и другие исследования работы организма на экспертном оборудовании.',
        services: [['УЗИ органов брюшной полости', 45, FASTING], ['УЗИ щитовидной железы', 30], ['УЗИ органов малого таза', 40, 'Наполненный мочевой пузырь: выпить 1 литр воды за час до исследования.']],
    },
    {
        id: 8, title: 'Рентген', slug: 'rentgen', specialtyId: 8,
        description: 'Прицельные и панорамные снимки зубов, томография челюсти — результат сразу на руки.',
        services: [['Прицельный снимок зуба', 10], ['Панорамный снимок (ОПТГ)', 30, XRAY], ['Конусно-лучевая томография (КЛКТ) одной челюсти', 70, XRAY]],
    },
];

export const MOCK_PRICE_LIST: IPriceListGroup[] = DIRECTIONS.map((direction) => ({
    directionId: direction.id,
    title: direction.title,
    slug: direction.slug,
    specialtyId: direction.specialtyId,
    services: direction.services.map(([title, price, preparation, isFrom], index) => ({
        id: direction.id * 100 + index,
        directionId: direction.id,
        directionTitle: direction.title,
        directionSlug: direction.slug,
        title,
        price,
        isPriceFrom: Boolean(isFrom),
        durationMinutes: 30,
        isOnlineBookable: direction.slug !== 'analizy',
        preparation: preparation ?? null,
        sortOrder: (index + 1) * 10,
        isActive: true,
    })),
}));

export const MOCK_DIRECTION_META = DIRECTIONS.map(({ id, description, specialtyId }) => ({ id, description, specialtyId }));
