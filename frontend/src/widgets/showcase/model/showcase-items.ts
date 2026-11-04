import { ROUTES } from '@/shared/config';
import type { ShowcaseItem } from './showcase-item';

const IMG = '/images/sections';
const BOOK = { label: 'Записаться', to: ROUTES.appointment };

// Порядок: свежее и главное действие наверху, справочные разделы ниже.
export const SHOWCASE_ITEMS: ShowcaseItem[] = [
    {
        sectionId: 'news',
        align: 'left',
        image: `${IMG}/news.jpg`,
        imageMobile: `${IMG}/news-mobile.jpg`,
        title: 'Новости и акции',
        subtitle: 'Новые врачи, сезонные предложения и полезные статьи о здоровье.',
    },
    {
        sectionId: 'appointment',
        align: 'left',
        image: `${IMG}/appointment.svg`,
        focus: '75% 50%',
        emblem: true,
        title: 'Запишитесь за минуту',
        subtitle: 'Выберите врача и удобное время — администратор перезвонит и подтвердит запись.',
        secondary: { label: 'Позвонить', to: ROUTES.contacts },
    },
    {
        sectionId: 'doctors',
        align: 'right',
        image: `${IMG}/doctors.jpg`,
        imageMobile: `${IMG}/doctors-mobile.jpg`,
        focus: '70% 30%',
        title: 'Врачи, которым доверяют',
        subtitle: 'Более 20 специалистов с категориями и многолетним опытом — подберём того, кто нужен именно вам.',
        secondary: BOOK,
    },
    {
        sectionId: 'services',
        align: 'left',
        image: `${IMG}/services.jpg`,
        imageMobile: `${IMG}/services-mobile.jpg`,
        focus: '60% 35%',
        title: 'Направления медицины',
        subtitle: 'Терапия, УЗИ, гинекология, неврология и другие — всё в одном центре.',
        secondary: BOOK,
    },
    {
        sectionId: 'analyses',
        align: 'left',
        image: `${IMG}/analyses.jpg`,
        imageMobile: `${IMG}/analyses-mobile.jpg`,
        focus: '65% 50%',
        title: 'Анализы в кратчайшие сроки',
        subtitle: 'Современная лаборатория: большинство результатов пришлём на почту уже на следующий день.',
    },
    {
        sectionId: 'insurance',
        align: 'right',
        image: `${IMG}/insurance.jpg`,
        imageMobile: `${IMG}/insurance-mobile.jpg`,
        focus: '35% 50%',
        title: 'Лечение по полису ДМС',
        subtitle: 'Работаем с ведущими страховыми компаниями — оформим всё сами.',
    },
    {
        sectionId: 'prices',
        align: 'right',
        image: `${IMG}/prices.jpg`,
        imageMobile: `${IMG}/prices-mobile.jpg`,
        focus: '30% 50%',
        title: 'Стоимость лечения — заранее',
        subtitle: 'Цены на приёмы врачей, УЗИ и анализы. Без скрытых доплат и навязанных услуг.',
    },
    {
        sectionId: 'about',
        align: 'left',
        image: `${IMG}/about.jpg`,
        imageMobile: `${IMG}/about-mobile.jpg`,
        focus: '60% 50%',
        title: 'Центр с душой',
        subtitle: 'Уютные кабинеты, современное оборудование и внимательный персонал.',
    },
];
