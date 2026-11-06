import { ROUTES } from './routes';
import type { SiteSection } from './site-section';

export const SITE_SECTIONS = {
    appointment: {
        id: 'appointment',
        path: ROUTES.appointment,
        title: 'Запись на приём',
        description: 'Выберите специалиста и удобное время — администратор подтвердит запись звонком.',
        icon: 'calendar',
    },
    directions: {
        id: 'directions',
        path: ROUTES.directions,
        title: 'Направления',
        description: 'Анализы, кардиология, гинекология, стоматология и ещё 5 направлений — специалисты, услуги и цены.',
        icon: 'stethoscope',
    },
    doctors: {
        id: 'doctors',
        path: ROUTES.doctors,
        title: 'Специалисты',
        description: 'Врачи и медсёстры с опытом, категориями и честными отзывами.',
        icon: 'doctor',
    },
    prices: {
        id: 'prices',
        path: ROUTES.prices,
        title: 'Прайс-лист',
        description: 'Стоимость консультаций, диагностики и анализов.',
        icon: 'clipboard',
    },
    analyses: {
        id: 'analyses',
        // Анализы — одно из направлений: ведём на его страницу
        path: `${ROUTES.directions}/analizy`,
        title: 'Анализы',
        description: 'Лабораторная диагностика, результаты — на электронную почту.',
        icon: 'flask',
    },
    insurance: {
        id: 'insurance',
        path: ROUTES.insurance,
        title: 'ДМС',
        description: 'Обслуживание по полисам добровольного страхования.',
        icon: 'shield',
    },
    about: {
        id: 'about',
        path: ROUTES.about,
        title: 'О центре',
        description: 'Кто мы, как работаем и почему нам доверяют.',
        icon: 'building',
    },
    news: {
        id: 'news',
        path: ROUTES.news,
        title: 'Новости',
        description: 'Акции, новые специалисты и полезные статьи.',
        icon: 'news',
    },
    contacts: {
        id: 'contacts',
        path: ROUTES.contacts,
        title: 'Контакты',
        description: 'Как нас найти и связаться удобным способом.',
        icon: 'mapPin',
    },
} as const satisfies Record<string, SiteSection>;

export type SiteSectionId = keyof typeof SITE_SECTIONS;
