import type { Messenger } from '@/shared/config';

/** Ссылка, которая открывает чат с номером в мессенджере. */
export function getMessengerLink(messenger: Messenger, phone: string): string {
    const digits = phone.replace(/\D/g, '');

    switch (messenger) {
        case 'viber':
            return `viber://chat?number=%2B${digits}`;
        case 'telegram':
            return `https://t.me/+${digits}`;
        case 'whatsapp':
            return `https://wa.me/${digits}`;
    }
}
