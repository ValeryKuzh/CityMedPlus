import React from 'react';
import { Route, Routes } from 'react-router-dom';
import { ROUTES } from '@/shared/config';
import { MainPage } from '@/pages/main';
import { DoctorsCatalogPage } from '@/pages/doctors-catalog';
import { DoctorDetailsPage } from '@/pages/doctor-details';
import { SectionPlaceholderPage } from '@/pages/section-placeholder';
import { ContactsPage } from '@/pages/contacts';
import { MainLayout } from '../layouts/MainLayout';

export const AppRouter: React.FC = () => (
    <Routes>
        <Route element={<MainLayout />}>
            <Route path={ROUTES.home} element={<MainPage />} />
            <Route path={ROUTES.doctors} element={<DoctorsCatalogPage />} />
            <Route path={`${ROUTES.doctors}/:id`} element={<DoctorDetailsPage />} />
            <Route path={ROUTES.appointment} element={<SectionPlaceholderPage sectionId="appointment" />} />
            <Route path={ROUTES.services} element={<SectionPlaceholderPage sectionId="services" />} />
            <Route path={ROUTES.prices} element={<SectionPlaceholderPage sectionId="prices" />} />
            <Route path={ROUTES.analyses} element={<SectionPlaceholderPage sectionId="analyses" />} />
            <Route path={ROUTES.insurance} element={<SectionPlaceholderPage sectionId="insurance" />} />
            <Route path={ROUTES.about} element={<SectionPlaceholderPage sectionId="about" />} />
            <Route path={ROUTES.news} element={<SectionPlaceholderPage sectionId="news" />} />
            <Route path={ROUTES.contacts} element={<ContactsPage />} />
            <Route path="*" element={<MainPage />} />
        </Route>
    </Routes>
);
