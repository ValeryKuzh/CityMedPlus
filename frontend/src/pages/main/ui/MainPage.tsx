import React from 'react';
import { CLINIC, SITE_SECTIONS } from '@/shared/config';
import { Hero } from '@/widgets/hero';
import { SectionNav, type SectionNavItem } from '@/widgets/section-nav';
import { Showcase, SHOWCASE_ITEMS } from '@/widgets/showcase';
import { SocialPromo } from '@/widgets/social-promo';
import { ClinicContacts } from '@/widgets/clinic-contacts';

// Порядок пунктов повторяет порядок секций на странице
const NAV_ITEMS: SectionNavItem[] = [
    ...SHOWCASE_ITEMS.map(({ sectionId }) => SITE_SECTIONS[sectionId]),
    { id: 'socials', title: 'Соцсети', icon: 'chat' },
    SITE_SECTIONS.contacts,
];

export const MainPage: React.FC = () => (
    <>
        <Hero />
        <SectionNav items={NAV_ITEMS} />
        <Showcase />
        <SocialPromo socials={CLINIC.socials} />
        <ClinicContacts clinic={CLINIC} compact withHeading />
    </>
);
