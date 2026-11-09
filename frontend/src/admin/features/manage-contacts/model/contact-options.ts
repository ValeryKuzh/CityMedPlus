import type { ClinicPhone, Messenger } from '@/shared/config';

export const PHONE_KIND_OPTIONS: { value: ClinicPhone['kind']; label: string }[] = [
    { value: 'city', label: 'Городской' },
    { value: 'mobile', label: 'Мобильный' },
];

export const MESSENGER_OPTIONS: { value: Messenger; label: string }[] = [
    { value: 'viber', label: 'Viber' },
    { value: 'telegram', label: 'Telegram' },
    { value: 'whatsapp', label: 'WhatsApp' },
];

export const SOCIAL_NETWORK_OPTIONS: { value: string; label: string }[] = [
    { value: 'instagram', label: 'Instagram' },
    { value: 'telegram', label: 'Telegram' },
    { value: 'viber', label: 'Viber' },
    { value: 'other', label: 'Другая сеть' },
];
