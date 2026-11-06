import React from 'react';
import type { ClinicInfo } from '@/shared/config';
import { Icon } from '@/shared/ui/icon';
import { SectionHeading } from '@/shared/ui/section-heading';
import { ContactsMap } from './ContactsMap';
import { FindUsPanel } from './FindUsPanel';
import { LocationCard } from './LocationCard';
import styles from './ClinicContacts.module.css';

interface IClinicContactsProps {
    clinic: ClinicInfo;
    /** На главной — с заголовком секции; на странице контактов заголовок даёт PageIntro */
    withHeading?: boolean;
    /** Короткая версия для главной: без плашки и почты. Соцсети — отдельным блоком SocialPromo */
    compact?: boolean;
}

export const ClinicContacts: React.FC<IClinicContactsProps> = ({ clinic, withHeading = false, compact = false }) => (
    <section id="contacts" className={styles.section}>
        <div className="container">
            {withHeading && (
                <SectionHeading
                    eyebrow="Контакты"
                    title="Как нас найти и куда звонить"
                    description={
                        compact
                            ? 'Два ресепшена в одном здании. Звоните на любой — администратор запишет к нужному специалисту.'
                            : `Два помещения с отдельными ресепшенами в одном здании: ${clinic.city}, ${clinic.street}.`
                    }
                />
            )}

            {!compact && (
                <div className={styles.notice}>
                    <Icon name="phone" size={20} />
                    <p>
                        <strong>Звоните на любой ресепшен</strong> — администратор запишет к нужному специалисту
                        и подскажет, в какое помещение подойти.
                    </p>                </div>
            )}

            <div className={styles.locations}>
                {clinic.locations.map((location) => (
                    <LocationCard key={location.id} location={location} />
                ))}
            </div>

            <div className={styles.findUs}>
                <FindUsPanel clinic={clinic} />
                <ContactsMap clinic={clinic} />
            </div>
        </div>
    </section>
);
