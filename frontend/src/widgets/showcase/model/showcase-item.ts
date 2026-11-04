import type { SiteSectionId } from '@/shared/config';

/** Фото-секция главной в духе apple.com: одна секция во всю ширину — один раздел сайта. */
export interface ShowcaseItem {
    sectionId: SiteSectionId;
    /** С какой стороны текст — выбирается так, чтобы не перекрывать главное на фото */
    align: 'left' | 'right';
    image: string;
    /** Отдельный вертикальный кадр для узких экранов */
    imageMobile?: string;
    /** Точка фокуса фото при обрезке, CSS object-position */
    focus?: string;
    title: string;
    subtitle: string;
    /** Показать поверх фона эмблему клиники с кольцами (для абстрактных фонов без фото) */
    emblem?: boolean;
    /** Вторая ссылка рядом с «Подробнее» */
    secondary?: { label: string; to: string };
}
