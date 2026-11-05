import React from 'react';
import type { ClinicInfo } from '@/shared/config';
import { getRouteUrls } from '@/shared/lib';
import { Icon } from '@/shared/ui/icon';
import styles from './FindUsPanel.module.css';

interface IFindUsPanelProps {
    clinic: ClinicInfo;
}

/** Карточка у карты: адрес, ориентиры на месте и маршрут в нужном режиме. Без повторов того, что есть в карточках ресепшенов. */
export const FindUsPanel: React.FC<IFindUsPanelProps> = ({ clinic }) => {
    const routes = getRouteUrls(clinic.coordinates);
    const rooms = clinic.locations.map((location) => location.shortTitle.replace('пом. ', '')).join(' и ');

    const modes = [
        { key: 'walk', label: 'Пешком', icon: 'walk', href: routes.walk },
        { key: 'car', label: 'На машине', icon: 'car', href: routes.car },
        { key: 'transit', label: 'Транспортом', icon: 'bus', href: routes.transit },
    ] as const;

    return (
        <div className={styles.panel}>
            <div className={styles.head}>
                <span className={styles.pin} aria-hidden="true">
                    <Icon name="mapPin" size={26} />
                </span>
                <div>
                    <span className={styles.caption}>Как добраться</span>
                    <h3 className={styles.address}>
                        {clinic.city}, {clinic.street}
                    </h3>
                    <span className={styles.rooms}>Помещения {rooms} — в одном здании</span>
                </div>
            </div>

            {clinic.landmarks.length > 0 && (
                <div className={styles.landmarks}>
                    <span className={styles.label}>Ориентиры</span>
                    <ul className={styles.landmarkList}>
                        {clinic.landmarks.map((landmark) => (
                            <li key={landmark} className={styles.landmark}>
                                <span className={styles.dot} aria-hidden="true" />
                                {landmark}
                            </li>
                        ))}
                    </ul>
                </div>
            )}

            <div className={styles.route}>
                <span className={styles.label}>Построить маршрут</span>
                <div className={styles.modes}>
                    {modes.map((mode) => (
                        <a key={mode.key} href={mode.href} className={styles.mode} target="_blank" rel="noopener noreferrer">
                            <span className={styles.modeIcon}>
                                <Icon name={mode.icon} size={24} />
                            </span>
                            {mode.label}
                        </a>
                    ))}
                </div>
                <a href={routes.google} className={styles.google} target="_blank" rel="noopener noreferrer">
                    Открыть в Google Картах
                    <Icon name="arrowUpRight" size={16} strokeWidth={2.2} />
                </a>
            </div>
        </div>
    );
};
