import type { ShowcaseItem } from './showcase-item';

const IMG = '/images/sections';

// Секции во всю ширину, одна под другой — по одной на раздел.
export const SHOWCASE_ITEMS: ShowcaseItem[] = [
    {
        sectionId: 'news',
        align: 'left',
        image: `${IMG}/news.jpg`,
        imageMobile: `${IMG}/news-mobile.jpg`,
        title: 'Новости и акции',
        subtitle: 'Новые специалисты, сезонные предложения и полезные статьи о здоровье.',
    },
    {
        sectionId: 'doctors',
        align: 'right',
        image: `${IMG}/doctors.jpg`,
        imageMobile: `${IMG}/doctors-mobile.jpg`,
        focus: '70% 30%',
        title: 'Специалисты, которым доверяют',
        subtitle: 'Врачи и медсёстры с категориями и многолетним опытом — подберём того, кто нужен именно вам.',
    },
    {
        sectionId: 'directions',
        align: 'left',
        image: `${IMG}/services.jpg`,
        imageMobile: `${IMG}/services-mobile.jpg`,
        focus: '60% 35%',
        title: 'Направления медицины',
        subtitle: 'Кардиология, гинекология, стоматология, функциональная диагностика, рентген — всё в одном центре.',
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
        subtitle: 'Цены на приёмы врачей, диагностику и анализы. Без скрытых доплат и навязанных услуг.',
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
