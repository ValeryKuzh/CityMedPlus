import React, { useEffect, useRef, useState } from 'react';
import { getMainPhone } from '@/entities/clinic';
import type { ClinicInfo } from '@/shared/config';
import { formatPhoneHref } from '@/shared/lib';
import { BrandIcon } from '@/shared/ui/brand-icon';
import { Icon } from '@/shared/ui/icon';
import type { IContactAction } from '../model/contact-action';
import styles from './QuickContact.module.css';

interface IQuickContactProps {
    clinic: ClinicInfo;
}

/** Плавающая кнопка «Связаться»: звонок и соцсети всегда под рукой, на любой странице. */
export const QuickContact: React.FC<IQuickContactProps> = ({ clinic }) => {
    const [open, setOpen] = useState(false);
    const rootRef = useRef<HTMLDivElement>(null);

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

    const actions: IContactAction[] = [
        { key: 'phone', label: 'Позвонить', href: formatPhoneHref(getMainPhone(clinic).number), icon: 'phone', external: false },
        ...clinic.socials.map((social) => ({
            key: social.network,
            label: social.label,
            href: social.url,
            brand: social.network,
            external: true,
        })),
    ];

    return (
        <div ref={rootRef} className={`${styles.root} ${open ? styles.open : ''}`}>
            <ul className={styles.actions} aria-hidden={!open}>
                {actions.map((action, index) => (
                    <li
                        key={action.key}
                        className={styles.action}
                        // Пункты выезжают по очереди снизу вверх
                        style={{ transitionDelay: open ? `${(actions.length - 1 - index) * 40}ms` : '0ms' }}
                    >
                        <a
                            href={action.href}
                            className={styles.link}
                            tabIndex={open ? 0 : -1}
                            {...(action.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                            onClick={() => setOpen(false)}
                        >
                            <span className={styles.label}>{action.label}</span>
                            <span className={styles.actionIcon}>
                                {action.brand ? <BrandIcon name={action.brand} size={24} /> : action.icon && <Icon name={action.icon} size={24} />}
                            </span>
                        </a>
                    </li>
                ))}
            </ul>

            <button
                type="button"
                className={styles.toggle}
                onClick={() => setOpen((value) => !value)}
                aria-expanded={open}
                aria-label={open ? 'Скрыть способы связи' : 'Связаться с нами'}
            >
                <Icon name={open ? 'close' : 'chat'} size={24} />
                <span className={styles.toggleLabel}>Связаться</span>
            </button>
        </div>
    );
};
