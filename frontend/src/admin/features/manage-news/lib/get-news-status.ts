import type { INewsListItem } from '../model/news-list-item';
import type { NewsStatus } from '../model/news-status';
import { toClinicLocal } from './to-clinic-local';

/** Опубликована, запланирована (дата выхода впереди) или черновик. nowLocal: «2026-11-09T14:30:00» по времени клиники. */
export function getNewsStatus(item: Pick<INewsListItem, 'isPublished' | 'publishedAt'>, nowLocal: string): NewsStatus {
    if (!item.isPublished) return 'draft';
    return item.publishedAt && toClinicLocal(item.publishedAt) > nowLocal ? 'scheduled' : 'published';
}
