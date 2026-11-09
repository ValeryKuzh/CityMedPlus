import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { LoginPage } from '@/admin/pages/login';
import { DoctorsListPage } from '@/admin/pages/doctors-list';
import { DoctorEditPage } from '@/admin/pages/doctor-edit';
import { CatalogPage } from '@/admin/pages/catalog';
import { DirectionEditPage } from '@/admin/pages/direction-edit';
import { ServiceEditPage } from '@/admin/pages/service-edit';
import { AppointmentsPage } from '@/admin/pages/appointments';
import { ContactsEditPage } from '@/admin/pages/contacts-edit';
import { DashboardPage } from '@/admin/pages/dashboard';
import { InfoPagesEditPage } from '@/admin/pages/info-pages-edit';
import { NewsEditPage } from '@/admin/pages/news-edit';
import { NewsListPage } from '@/admin/pages/news-list';
import { RoomsPage } from '@/admin/pages/rooms';
import { SchedulePage } from '@/admin/pages/schedule';
import { UsersPage } from '@/admin/pages/users';
import { WaitlistPage } from '@/admin/pages/waitlist';
import { AdminLayout } from '@/admin/widgets/admin-layout';
import { RequireAdministrator } from './RequireAdministrator';
import { RequireAuth } from './RequireAuth';

export const AdminRouter: React.FC = () => (
    <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route
            element={
                <RequireAuth>
                    <AdminLayout />
                </RequireAuth>
            }
        >
            <Route path="/" element={<DashboardPage />} />
            <Route path="/appointments" element={<AppointmentsPage />} />
            <Route path="/schedule" element={<SchedulePage />} />
            <Route path="/waitlist" element={<WaitlistPage />} />
            <Route path="/news" element={<NewsListPage />} />
            <Route path="/news/new" element={<NewsEditPage />} />
            <Route path="/news/:id" element={<NewsEditPage />} />
            {/* Настройка клиники — только администратору */}
            <Route element={<RequireAdministrator />}>
                <Route path="/rooms" element={<RoomsPage />} />
                <Route path="/doctors" element={<DoctorsListPage />} />
                <Route path="/doctors/:id" element={<DoctorEditPage />} />
                <Route path="/services" element={<CatalogPage />} />
                <Route path="/services/directions/:id" element={<DirectionEditPage />} />
                <Route path="/services/items/:id" element={<ServiceEditPage />} />
                <Route path="/contacts" element={<ContactsEditPage />} />
                <Route path="/pages" element={<InfoPagesEditPage />} />
                <Route path="/users" element={<UsersPage />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
    </Routes>
);
