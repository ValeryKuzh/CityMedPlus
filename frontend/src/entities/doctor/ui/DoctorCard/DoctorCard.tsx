import React from 'react';
import { Link } from 'react-router-dom';
import { ROUTES } from '@/shared/config';
import { Icon } from '@/shared/ui/icon';
import type { IDoctorSummary } from '../../model/doctor-summary';
import { DoctorPhoto } from '../DoctorPhoto/DoctorPhoto';
import styles from './DoctorCard.module.css';

interface IDoctorCardProps {
    doctor: IDoctorSummary;
    eager?: boolean;
}

export const DoctorCard: React.FC<IDoctorCardProps> = ({ doctor, eager }) => (
    <Link to={`${ROUTES.doctors}/${doctor.id}`} className={styles.card}>
        <DoctorPhoto doctor={doctor} className={styles.photo} eager={eager} />

        <span className={styles.info}>
            <span className={styles.position}>{doctor.position}</span>
            <span className={styles.name}>
                <span className={styles.surname}>{doctor.surname}</span>
                {[doctor.name, doctor.patronymic].filter(Boolean).join(' ')}
            </span>
        </span>

        <span className={styles.more}>
            Подробнее
            <span className={styles.arrow} aria-hidden="true">
                <Icon name="arrowUpRight" size={18} strokeWidth={2.2} />
            </span>
        </span>
    </Link>
);
