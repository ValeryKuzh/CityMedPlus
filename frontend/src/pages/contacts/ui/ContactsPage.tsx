import React from 'react';
import { CLINIC, SITE_SECTIONS } from '@/shared/config';
import { Icon } from '@/shared/ui/icon';
import { PageIntro } from '@/shared/ui/page-intro';
import { ClinicContacts } from '@/widgets/clinic-contacts';
import { SocialCards } from '@/widgets/social-promo';
import styles from './ContactsPage.module.css';

// Сверху — соцсети (активно продвигаем), ниже — телефоны ресепшенов, адрес и карта
export const ContactsPage: React.FC = () => (
    <>
        <PageIntro
            title={SITE_SECTIONS.contacts.title}
            lead={`Два помещения с отдельными ресепшенами в одном здании: ${CLINIC.city}, ${CLINIC.street}.`}
            icon={<Icon name={SITE_SECTIONS.contacts.icon} size={30} />}
        />
        <section className={`container ${styles.socials}`} aria-label="Мы в соцсетях">
            <SocialCards socials={CLINIC.socials} />
        </section>
        <ClinicContacts clinic={CLINIC} />
    </>
);
