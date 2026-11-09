export type NewsStatus = 'published' | 'scheduled' | 'draft';

export const NEWS_STATUS_LABEL: Record<NewsStatus, string> = {
    published: 'Опубликована',
    scheduled: 'Запланирована',
    draft: 'Черновик',
};
