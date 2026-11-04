import type { Direction } from './direction';

// Временный список, пока направления не приходят из API специальностей.
export const DIRECTIONS: Direction[] = [
    { slug: 'therapy', title: 'Терапия', icon: 'stethoscope' },
    { slug: 'ultrasound', title: 'УЗИ-диагностика', icon: 'wave' },
    { slug: 'lab', title: 'Анализы', icon: 'flask' },
    { slug: 'gynecology', title: 'Гинекология', icon: 'venus' },
    { slug: 'urology', title: 'Урология', icon: 'droplet' },
    { slug: 'neurology', title: 'Неврология', icon: 'brain' },
    { slug: 'endocrinology', title: 'Эндокринология', icon: 'pulse' },
    { slug: 'cardiology', title: 'Кардиология', icon: 'heart' },
    { slug: 'surgery', title: 'Хирургия', icon: 'cross' },
    { slug: 'orthopedics', title: 'Ортопедия и травматология', icon: 'bone' },
    { slug: 'dermatology', title: 'Дерматология', icon: 'sparkle' },
    { slug: 'psychotherapy', title: 'Психотерапия', icon: 'chat' },
];
