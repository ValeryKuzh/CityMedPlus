import React, { useState } from 'react';
import type { IDoctorSummary } from '../../model/doctor-summary';
import { getDoctorFullName } from '../../lib/get-doctor-full-name';
import { getDoctorInitials } from '../../lib/get-doctor-initials';
import styles from './DoctorPhoto.module.css';

interface IDoctorPhotoProps {
    doctor: IDoctorSummary;
    className?: string;
    eager?: boolean;
    /** Маленькая аватарка (списки в админке) — мелкие инициалы */
    compact?: boolean;
}

type PhotoState = 'loading' | 'loaded' | 'failed';

/**
 * Фото врача поверх фирменной заглушки с инициалами. Заглушка видна всегда, пока фото не загрузилось:
 * так не бывает пустого места при медленной, битой или неверной ссылке (например, на страницу, а не на файл).
 */
export const DoctorPhoto: React.FC<IDoctorPhotoProps> = ({ doctor, className, eager = false, compact = false }) => {
    // Результат загрузки привязан к адресу: при смене ссылки (предпросмотр в админке) начинаем заново
    const [result, setResult] = useState<{ url: string; state: PhotoState } | null>(null);
    const url = doctor.photoUrl ?? '';
    const state: PhotoState = result?.url === url ? result.state : 'loading';
    const setState = (next: PhotoState) => setResult({ url, state: next });
    const hasPhoto = Boolean(url) && state !== 'failed';

    return (
        <div className={`${styles.photo} ${compact ? styles.compact : ''} ${className ?? ''}`}>
            <span className={styles.placeholder} aria-hidden="true">
                <img src="/icon.svg" alt="" className={styles.emblem} />
                <span className={styles.initials}>{getDoctorInitials(doctor)}</span>
            </span>

            {hasPhoto && (
                <img
                    key={url}
                    src={url}
                    alt={getDoctorFullName(doctor)}
                    className={`${styles.image} ${state === 'loaded' ? styles.imageLoaded : ''}`}
                    loading={eager ? 'eager' : 'lazy'}
                    decoding="async"
                    onLoad={(event) => setState(event.currentTarget.naturalWidth > 0 ? 'loaded' : 'failed')}
                    onError={() => setState('failed')}
                />
            )}
        </div>
    );
};
