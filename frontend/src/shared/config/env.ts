export const ENV = {
    /** Doctor API */
    API_URL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
    /** Identity API — вход в админку */
    IDENTITY_URL: import.meta.env.VITE_IDENTITY_URL || 'http://localhost:5001/api',
    /** Catalog API — направления, услуги, прайс-лист */
    CATALOG_URL: import.meta.env.VITE_CATALOG_URL || 'http://localhost:5002/api',
    /** Booking API — расписание, заявки пациентов */
    BOOKING_URL: import.meta.env.VITE_BOOKING_URL || 'http://localhost:5003/api',
    /** Content API — контакты клиники и новости */
    CONTENT_URL: import.meta.env.VITE_CONTENT_URL || 'http://localhost:5004/api',
    /** Адрес публичного сайта — ссылки «Посмотреть на сайте» из админки */
    SITE_URL: import.meta.env.VITE_SITE_URL || 'http://localhost:3000',
    TIMEOUT: 10000, // Максимальное время ожидания запроса
    /** VITE_USE_MOCKS=true — работать на демо-данных без запущенного бэкенда */
    USE_MOCKS: import.meta.env.VITE_USE_MOCKS === 'true',
} as const;
