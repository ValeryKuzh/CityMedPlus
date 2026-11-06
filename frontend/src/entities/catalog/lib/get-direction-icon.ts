import type { IconName } from '@/shared/ui/icon';

// Иконка по ключевому слову в адресе страницы направления; новые направления без совпадений — стетоскоп
const ICON_BY_KEYWORD: [keyword: string, icon: IconName][] = [
    ['kardio', 'heart'],
    ['nevro', 'brain'],
    ['uzi', 'wave'],
    ['funktsion', 'wave'],
    ['analiz', 'flask'],
    ['labor', 'flask'],
    ['endokrin', 'pulse'],
    ['oftalm', 'eye'],
    ['ginek', 'venus'],
    ['urolog', 'droplet'],
    ['khirurg', 'cross'],
    ['ortoped', 'bone'],
    ['travmat', 'bone'],
    ['dermat', 'sparkle'],
    ['psikh', 'chat'],
    ['pediatr', 'doctor'],
    ['stomat', 'tooth'],
    ['rentgen', 'scan'],
];

export function getDirectionIcon(slug: string): IconName {
    return ICON_BY_KEYWORD.find(([keyword]) => slug.includes(keyword))?.[1] ?? 'stethoscope';
}
