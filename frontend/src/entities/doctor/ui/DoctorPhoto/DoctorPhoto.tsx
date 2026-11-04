import React, { useState } from 'react';
import type { IDoctorSummary } from '../../model/doctor-summary';
import { getDoctorFullName } from '../../lib/get-doctor-full-name';
import { getDoctorInitials } from '../../lib/get-doctor-initials';
import styles from './DoctorPhoto.module.css';

interface IDoctorPhotoProps {
    doctor: IDoctorSummary;
    className?: string;
    eager?: boolean;
}

/** Фото врача; если фото нет или оно не загрузилось — фирменная заглушка с инициалами. */
export const DoctorPhoto: React.FC<IDoctorPhotoProps> = ({ doctor, className, eager = false }) => {
    const [failed, setFailed] = useState(false);
    const showImage = Boolean(doctor.photoUrl) && !failed;

    return (
        <div className={`${styles.photo} ${className ?? ''}`}>
            {showImage ? (
                <img
                    src={doctor.photoUrl!}
                    alt={getDoctorFullName(doctor)}
                    className={styles.image}
                    loading={eager ? 'eager' : 'lazy'}
                    decoding="async"
                    onError={() => setFailed(true)}
                />
            ) : (
                <span className={styles.placeholder} aria-hidden="true">
                    <img src="/icon.svg" alt="" className={styles.emblem} />
                    <span className={styles.initials}>{getDoctorInitials(doctor)}</span>
                </span>
            )}
        </div>
    );
};
