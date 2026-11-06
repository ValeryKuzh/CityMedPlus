import { useEffect, useState } from 'react';

/** Возвращает id секции, которая сейчас пересекает верхнюю треть экрана (scroll-spy). */
export function useActiveSection(ids: readonly string[]): string | null {
    const [activeId, setActiveId] = useState<string | null>(null);
    const idsKey = ids.join('|');

    useEffect(() => {
        const elements = idsKey
            .split('|')
            .map((id) => document.getElementById(id))
            .filter((element): element is HTMLElement => element !== null);

        if (elements.length === 0) {
            return;
        }

        const observer = new IntersectionObserver(
            (entries) => {
                const visible = entries.filter((entry) => entry.isIntersecting);
                if (visible.length > 0) {
                    setActiveId(visible[0].target.id);
                } else if (window.scrollY < elements[0].offsetTop - window.innerHeight / 2) {
                    setActiveId(null);
                }
            },
            // Узкая полоса на уровне ~35% высоты экрана: активна та секция, что под ней.
            { rootMargin: '-35% 0px -64% 0px' },
        );

        elements.forEach((element) => observer.observe(element));
        return () => observer.disconnect();
    }, [idsKey]);

    return activeId;
}
