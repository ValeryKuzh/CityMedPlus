import React, { useEffect, useRef } from 'react';
import { Icon } from '@/shared/ui/icon';
import styles from './Dialog.module.css';

interface IDialogProps {
    title: string;
    onClose: () => void;
    children: React.ReactNode;
    /** Ширина окна */
    wide?: boolean;
}

/** Модальное окно: закрывается по Esc, крестику и клику по фону; фокус — на первое поле. */
export const Dialog: React.FC<IDialogProps> = ({ title, onClose, children, wide = false }) => {
    const panelRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const onKey = (event: KeyboardEvent) => {
            if (event.key === 'Escape') onClose();
        };
        document.addEventListener('keydown', onKey);
        document.body.style.overflow = 'hidden';
        panelRef.current?.querySelector<HTMLElement>('input, select, textarea, button:not([data-close])')?.focus();
        return () => {
            document.removeEventListener('keydown', onKey);
            document.body.style.overflow = '';
        };
    }, [onClose]);

    return (
        <div className={styles.overlay} onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
            <div ref={panelRef} className={`${styles.panel} ${wide ? styles.wide : ''}`} role="dialog" aria-modal="true" aria-label={title}>
                <header className={styles.head}>
                    <h2 className={styles.title}>{title}</h2>
                    <button type="button" className={styles.close} onClick={onClose} aria-label="Закрыть" data-close>
                        <Icon name="close" size={18} strokeWidth={2.2} />
                    </button>
                </header>
                {children}
            </div>
        </div>
    );
};
