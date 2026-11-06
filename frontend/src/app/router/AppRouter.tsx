import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { ROUTES, SITE_SECTIONS } from '@/shared/config';
import { MainPage } from '@/pages/main';
import { DoctorsCatalogPage } from '@/pages/doctors-catalog';
import { DoctorDetailsPage } from '@/pages/doctor-details';
import { SectionPlaceholderPage } from '@/pages/section-placeholder';
import { ContactsPage } from '@/pages/contacts';
import { DirectionsPage } from '@/pages/directions';
import { AppointmentPage } from '@/pages/appointment';
import { DirectionPage } from '@/pages/direction';
import { PricesPage } from '@/pages/prices';
import { MainLayout } from '../layouts/MainLayout';

export const AppRouter: React.FC = () => (
    <Routes>
        <Route element={<MainLayout />}>
            <Route path={ROUTES.home} element={<MainPage />} />
            <Route path={ROUTES.doctors} element={<DoctorsCatalogPage />} />
            <Route path={`${ROUTES.doctors}/:id`} element={<DoctorDetailsPage />} />
            <Route path={ROUTES.appointment} element={<AppointmentPage />} />
            <Route path={ROUTES.directions} element={<DirectionsPage />} />
            <Route path={`${ROUTES.directions}/:slug`} element={<DirectionPage />} />
            <Route path={ROUTES.prices} element={<PricesPage />} />
            <Route path={ROUTES.analyses} element={<Navigate to={SITE_SECTIONS.analyses.path} replace />} />
            <Route path={ROUTES.insurance} element={<SectionPlaceholderPage sectionId="insurance" />} />
            <Route path={ROUTES.about} element={<SectionPlaceholderPage sectionId="about" />} />
            <Route path={ROUTES.news} element={<SectionPlaceholderPage sectionId="news" />} />
            <Route path={ROUTES.contacts} element={<ContactsPage />} />
            <Route path="*" element={<MainPage />} />
        </Route>
    </Routes>
);
