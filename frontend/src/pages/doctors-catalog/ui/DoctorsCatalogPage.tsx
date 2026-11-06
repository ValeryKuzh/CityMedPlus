import React from 'react';
import { Link } from 'react-router-dom';
import { ROUTES, SITE_SECTIONS } from '@/shared/config';
import { Icon } from '@/shared/ui/icon';
import { PageIntro } from '@/shared/ui/page-intro';
import { DoctorsCatalog } from '@/widgets/doctors-catalog';
import styles from './DoctorsCatalogPage.module.css';

export const DoctorsCatalogPage: React.FC = () => (
    <>
        <PageIntro
            title={SITE_SECTIONS.doctors.title}
            lead="Врачи и медицинские сёстры с квалификационными категориями. Выберите специалиста, чтобы узнать о нём подробнее и записаться."
            icon={<Icon name={SITE_SECTIONS.doctors.icon} size={30} />}
            aside={
                <Link to={ROUTES.appointment} className="btn btn--accent">
                    Записаться на приём
                </Link>
            }
        />
        <div className={`container ${styles.body}`}>
            <DoctorsCatalog />
        </div>
    </>
);
