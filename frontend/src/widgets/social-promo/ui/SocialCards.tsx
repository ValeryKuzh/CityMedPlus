import React from 'react';
import type { SocialLink, SocialNetwork } from '@/shared/config';
import { BrandIcon } from '@/shared/ui/brand-icon';
import { Icon } from '@/shared/ui/icon';
import { InstagramFeed } from './InstagramFeed';
import styles from './SocialCards.module.css';

interface ISocialCardsProps {
    socials: SocialLink[];
}

const TELEGRAM_PERKS = ['Акции и скидки', 'Новые специалисты', 'Советы о здоровье'];

/** Карточки Telegram-канала и Instagram — без заголовка, чтобы вставлять в любую секцию. */
export const SocialCards: React.FC<ISocialCardsProps> = ({ socials }) => {
    const find = (network: SocialNetwork) => socials.find((social) => social.network === network);
    const telegram = find('telegram');
    const instagram = find('instagram');

    if (!telegram && !instagram) return null;

    return (
        <div className={styles.grid}>
            {telegram && (
                <a href={telegram.url} className={styles.telegram} target="_blank" rel="noopener noreferrer">
                    <span className={styles.watermark} aria-hidden="true">
                        <BrandIcon name="telegram" size={320} />
                    </span>
                    <span className={styles.logo}>
                        <BrandIcon name="telegram" size={30} />
                    </span>
                    <span className={styles.telegramTitle}>Telegram-канал</span>
                    <span className={styles.telegramText}>Новости центра и предложения — первыми, прямо в мессенджере.</span>
                    <span className={styles.perks}>
                        {TELEGRAM_PERKS.map((perk) => (
                            <span key={perk} className={styles.perk}>
                                <Icon name="check" size={16} strokeWidth={2.4} />
                                {perk}
                            </span>
                        ))}
                    </span>
                    <span className={styles.subscribe}>
                        Подписаться
                        <Icon name="arrowRight" size={18} strokeWidth={2.2} />
                    </span>
                </a>
            )}

            {instagram && (
                <div className={styles.side}>
                    {/* Шапка ведёт в профиль, каждое фото ленты — на свой пост */}
                    <div className={styles.instagram}>
                        <a href={instagram.url} className={styles.cardHead} target="_blank" rel="noopener noreferrer">
                            <span className={styles.logoSoft}>
                                <BrandIcon name="instagram" size={26} />
                            </span>
                            <span>
                                <span className={styles.cardTitle}>Instagram</span>
                                <span className={styles.cardText}>Жизнь центра и наша команда</span>
                            </span>
                            <Icon name="arrowUpRight" size={20} strokeWidth={2.2} className={styles.cardArrow} />
                        </a>
                        <InstagramFeed profileUrl={instagram.url} />
                    </div>
                </div>
            )}
        </div>
    );
};
