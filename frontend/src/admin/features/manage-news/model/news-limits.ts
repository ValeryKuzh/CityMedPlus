export const NEWS_LIMITS = {
    title: 200,
    summary: 500,
    body: 20000,
    coverMaxBytes: 5 * 1024 * 1024,
} as const;

export const COVER_ACCEPT = 'image/jpeg,image/png,image/webp';
