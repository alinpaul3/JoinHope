import { Navigate, Route, Routes } from 'react-router-dom';
import { AdminLayout } from '../layouts/AdminLayout';
import { PublicLayout } from '../layouts/PublicLayout';
import { VolunteerLayout } from '../layouts/VolunteerLayout';
import { AdminAnalyticsPage } from '../pages/admin/AdminAnalyticsPage';
import { AdminApplicationsPage } from '../pages/admin/AdminApplicationsPage';
import { AdminCertificatesPage } from '../pages/admin/AdminCertificatesPage';
import { AdminContributionsPage } from '../pages/admin/AdminContributionsPage';
import { AdminDashboardPage } from '../pages/admin/AdminDashboardPage';
import { AdminFaqsPage } from '../pages/admin/AdminFaqsPage';
import { AdminFeedbackPage } from '../pages/admin/AdminFeedbackPage';
import { AdminMatchingPage } from '../pages/admin/AdminMatchingPage';
import { AdminProjectDetailsPage } from '../pages/admin/AdminProjectDetailsPage';
import { AdminProjectLifecyclePage } from '../pages/admin/AdminProjectLifecyclePage';
import { AdminProjectsPage } from '../pages/admin/AdminProjectsPage';
import { AdminTeamsPage } from '../pages/admin/AdminTeamsPage';
import { AdminVolunteersPage } from '../pages/admin/AdminVolunteersPage';
import { CreateProjectPage } from '../pages/admin/CreateProjectPage';
import { EditProjectPage } from '../pages/admin/EditProjectPage';
import { ForgotPasswordPage } from '../pages/public/ForgotPasswordPage';
import { LandingPage } from '../pages/public/LandingPage';
import { LoginPage } from '../pages/public/LoginPage';
import { RegisterPage } from '../pages/public/RegisterPage';
import { UnauthorizedPage } from '../pages/public/UnauthorizedPage';
import { VerifyCertificatePage } from '../pages/public/VerifyCertificatePage';
import { NotificationsPage } from '../pages/shared/NotificationsPage';
import { EditVolunteerProfilePage } from '../pages/volunteer/EditVolunteerProfilePage';
import { FaqsPage } from '../pages/volunteer/FaqsPage';
import { MyApplicationsPage } from '../pages/volunteer/MyApplicationsPage';
import { MyCertificatesPage } from '../pages/volunteer/MyCertificatesPage';
import { MyContributionsPage } from '../pages/volunteer/MyContributionsPage';
import { MyProjectsPage } from '../pages/volunteer/MyProjectsPage';
import { OpportunitiesPage } from '../pages/volunteer/OpportunitiesPage';
import { OpportunityDetailsPage } from '../pages/volunteer/OpportunityDetailsPage';
import { RecommendedOpportunitiesPage } from '../pages/volunteer/RecommendedOpportunitiesPage';
import { VolunteerDashboardPage } from '../pages/volunteer/VolunteerDashboardPage';
import { VolunteerFeedbackPage } from '../pages/volunteer/VolunteerFeedbackPage';
import { VolunteerProfilePage } from '../pages/volunteer/VolunteerProfilePage';
import { VolunteerProjectWorkspacePage } from '../pages/volunteer/VolunteerProjectWorkspacePage';
import { ProtectedRoute } from './ProtectedRoute';
import { RoleRoute } from './RoleRoute';

export function AppRoutes() {
  return (
    <Routes>
      {/* Public routes */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/verify-certificate" element={<VerifyCertificatePage />} />
        <Route path="/verify-certificate/:code" element={<VerifyCertificatePage />} />
        <Route path="/unauthorized" element={<UnauthorizedPage />} />
      </Route>

      {/* Protected volunteer routes */}
      <Route element={<ProtectedRoute />}>
        <Route element={<RoleRoute allowedRoles={['VOLUNTEER']} />}>
          <Route path="/volunteer" element={<VolunteerLayout />}>
            <Route index element={<Navigate to="/volunteer/dashboard" replace />} />
            <Route path="dashboard" element={<VolunteerDashboardPage />} />
            <Route path="recommendations" element={<RecommendedOpportunitiesPage />} />
            <Route path="opportunities" element={<OpportunitiesPage />} />
            <Route path="opportunities/:id" element={<OpportunityDetailsPage />} />
            <Route path="applications" element={<MyApplicationsPage />} />
            <Route path="projects" element={<MyProjectsPage />} />
            <Route path="projects/:id" element={<VolunteerProjectWorkspacePage />} />
            <Route path="contributions" element={<MyContributionsPage />} />
            <Route path="feedback" element={<VolunteerFeedbackPage />} />
            <Route path="certificates" element={<MyCertificatesPage />} />
            <Route path="faqs" element={<FaqsPage />} />
            <Route path="notifications" element={<NotificationsPage />} />
            <Route path="profile" element={<VolunteerProfilePage />} />
            <Route path="profile/edit" element={<EditVolunteerProfilePage />} />
          </Route>
        </Route>

        {/* Protected administrator routes */}
        <Route element={<RoleRoute allowedRoles={['ADMIN']} />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="dashboard" element={<AdminDashboardPage />} />
            <Route path="analytics" element={<AdminAnalyticsPage />} />
            <Route path="applications" element={<AdminApplicationsPage />} />
            <Route path="matching" element={<AdminMatchingPage />} />
            <Route path="teams" element={<AdminTeamsPage />} />
            <Route path="contributions" element={<AdminContributionsPage />} />
            <Route path="feedback" element={<AdminFeedbackPage />} />
            <Route path="certificates" element={<AdminCertificatesPage />} />
            <Route path="faqs" element={<AdminFaqsPage />} />
            <Route path="notifications" element={<NotificationsPage />} />
            <Route path="volunteers" element={<AdminVolunteersPage />} />
            <Route path="projects" element={<AdminProjectsPage />} />
            <Route path="projects/new" element={<CreateProjectPage />} />
            <Route path="projects/:id" element={<AdminProjectDetailsPage />} />
            <Route path="projects/:id/lifecycle" element={<AdminProjectLifecyclePage />} />
            <Route path="projects/:id/edit" element={<EditProjectPage />} />
          </Route>
        </Route>
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
