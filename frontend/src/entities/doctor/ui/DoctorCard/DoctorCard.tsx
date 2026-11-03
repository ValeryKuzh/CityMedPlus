import React from 'react';
import type { IDoctorSummary } from '@/entities/doctor';
import styles from './DoctorCard.module.css';

interface IDoctorCardProps {
    doctor: IDoctorSummary;
    onSelect?: (id: number) => void;
}

export const DoctorCard: React.FC<IDoctorCardProps> = ({ doctor, onSelect }) => {
    const fullName = `${doctor.surname} ${doctor.name} ${doctor.patronymic}`.trim();

    return (
        <div
            className={styles.card}
            onClick={() => onSelect?.(doctor.id)}
        >
            {/* PNG Фото врача */}
            <div className={styles.avatarWrapper}>
                {doctor.photoUrl ? (
                    <img
                        src={doctor.photoUrl}
                        alt={fullName}
                        className={styles.avatar}
                    />
                ) : (
                    <span className={styles.noPhoto}>Нет фото</span>
                )}
            </div>

            {/* Нижняя плашка с ФИО и должностью */}
            <div className={styles.infoContainer}>
                <h3 className={styles.name}>{fullName}</h3>
                <p className={styles.position}>{doctor.position}</p>
            </div>
        </div>
    );
};