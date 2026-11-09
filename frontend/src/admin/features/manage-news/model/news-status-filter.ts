export type NewsStatusFilter = 'all' | 'published' | 'draft';

export const NEWS_STATUS_FILTERS: { value: NewsStatusFilter; label: string }[] = [
    { value: 'all', label: 'Все' },
    { value: 'published', label: 'Опубликованные' },
    { value: 'draft', label: 'Черновики' },
];
