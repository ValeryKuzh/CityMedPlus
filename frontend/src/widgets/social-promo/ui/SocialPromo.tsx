import React from 'react';
import type { SocialLink } from '@/shared/config';
import { SectionHeading } from '@/shared/ui/section-heading';
import { SocialCards } from './SocialCards';
import styles from './SocialPromo.module.css';

interface ISocialPromoProps {
    socials: SocialLink[];
}

/** Секция соцсетей для главной: заголовок «зачем подписываться» + карточки. */
export const SocialPromo: React.FC<ISocialPromoProps> = ({ socials }) => (
    <section id="socials" className={styles.section}>
        <div className="container">
            <SectionHeading
                eyebrow="Соцсети"
                title="Будьте на связи с нами"
                description="Акции, новости центра и полезные советы врачей — подписывайтесь, чтобы ничего не пропустить."
            />
            <SocialCards socials={socials} />
        </div>
    </section>
);
