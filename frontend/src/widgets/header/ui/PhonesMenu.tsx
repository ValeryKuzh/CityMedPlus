import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ROUTES, type ClinicLocation } from '@/shared/config';
import { Icon } from '@/shared/ui/icon';
import { PhoneLine } from '@/shared/ui/phone-line';
import styles from './PhonesMenu.module.css';

interface IPhonesMenuProps {
    locations: ClinicLocation[];
}

/** Кнопка с основным номером; по клику — все номера обоих ресепшенов. */
export const PhonesMenu: React.FC<IPhonesMenuProps> = ({ locations }) => {
    const [open, setOpen] = useState(false);
    const rootRef = useRef<HTMLDivElement>(null);
    const mainPhone = (locations.find((location) => location.isMain) ?? locations[0])?.phones[0];

    // Закрытие по клику вне меню и по Escape
    useEffect(() => {
        if (!open) return;

        const onPointerDown = (event: PointerEvent) => {
            if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
                setOpen(false);
            }
        };
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') setOpen(false);
        };

        document.addEventListener('pointerdown', onPointerDown);
        document.addEventListener('keydown', onKeyDown);
        return () => {
            document.removeEventListener('pointerdown', onPointerDown);
            document.removeEventListener('keydown', onKeyDown);
        };
    }, [open]);

    if (!mainPhone) return null;

    return (
        <div ref={rootRef} className={styles.menu}>
            <button
                type="button"
                className={`${styles.trigger} ${open ? styles.triggerOpen : ''}`}
                onClick={() => setOpen((value) => !value)}
                aria-expanded={open}
                aria-haspopup="dialog"
                aria-label="Телефоны центра"
            >
                <span className={styles.icon}>
                    <Icon name="phone" size={18} />
                </span>
                <span className={styles.text}>
                    <span className={styles.caption}>Телефоны · {locations.length} ресепшена</span>
                    <span className={styles.number}>{mainPhone.number}</span>
                </span>
                <Icon name="chevronDown" size={16} className={styles.chevron} />
            </button>

            {open && (
                <div className={styles.dropdown} role="dialog" aria-label="Телефоны центра">
                    <div className={styles.head}>
                        <strong className={styles.title}>Телефоны центра</strong>
                        <p className={styles.hint}>Звоните на любой ресепшен — администратор запишет к нужному специалисту.</p>
                    </div>

                    <div className={styles.groups}>
                        {locations.map((location) => (
                            <section key={location.id} className={styles.group}>
                                <h3 className={styles.groupTitle}>
                                    <span className={styles.badge}>{location.index}</span>
                                    <span>
                                        {location.title}
                                        <span className={styles.groupHours}>{location.hours}</span>
                                    </span>
                                </h3>
                                <div className={styles.phones}>
                                    {location.phones.map((phone) => (
                                        <PhoneLine key={phone.number} phone={phone} />
                                    ))}
                                </div>
                            </section>
                        ))}
                    </div>

                    <Link to={ROUTES.contacts} className={styles.all} onClick={() => setOpen(false)}>
                        <Icon name="mapPin" size={18} />
                        Адрес, карта и маршрут
                        <Icon name="arrowRight" size={16} strokeWidth={2.2} className={styles.allArrow} />
                    </Link>
                </div>
            )}
        </div>
    );
};
