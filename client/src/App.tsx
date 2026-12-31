import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import { AdminLayout } from './layouts/AdminLayout';
import { ClientLayout } from './layouts/ClientLayout';
import { FreelancerLayout } from './layouts/FreelancerLayout';
import { SupportLayout } from './layouts/SupportLayout';
import { LandingPage } from './pages/LandingPage';
import { ModulePlaceholderPage } from './pages/ModulePlaceholderPage';
import { UnauthorizedPage } from './pages/UnauthorizedPage';

// Auth
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage';

// Admin
import { AdminOverviewMetricsPage } from './pages/admin/AdminOverviewMetricsPage';
import { AdminUserDirectoryPage } from './pages/admin/AdminUserDirectoryPage';
import { AdminJobsPage } from './pages/admin/AdminJobsPage';
import { AdminJobModerationQueuePage } from './pages/admin/AdminJobModerationQueuePage';
import { AdminProjectOversightPage } from './pages/admin/AdminProjectOversightPage';
import { AdminCategoriesPage } from './pages/admin/AdminCategoriesPage';
import { AdminDisputesPage } from './pages/admin/AdminDisputesPage';

// Support
import { SupportDashboardPage } from './pages/support/SupportDashboardPage';
import { TicketInbox } from './components/support/TicketInbox';

// Client
import { ClientOverview } from './pages/client/ClientOverview';
import { ClientActivityTimeline } from './pages/client/activity/ClientActivityTimeline';
import { AuthenticatedClientJobCreation } from './pages/client/jobs/ClientJobCreationWizard';
import { AuthenticatedClientProfile } from './pages/client/profile/ClientProfilePage';
import { AuthenticatedClientPreferences } from './pages/client/preferences/ClientNotificationPreferences';

// Freelancer
import { FreelancerOverviewPage } from './dashboards/freelancer/FreelancerOverviewPage';
import { FreelancerJobsPage } from './dashboards/freelancer/FreelancerJobsPage';
import { FreelancerJobDetailPage } from './dashboards/freelancer/FreelancerJobDetailPage';
import { FreelancerProposalsPage } from './dashboards/freelancer/FreelancerProposalsPage';
import { FreelancerProjectsPage } from './dashboards/freelancer/FreelancerProjectsPage';
import { FreelancerProjectDetailPage } from './dashboards/freelancer/FreelancerProjectDetailPage';
import { FreelancerProfilePage } from './dashboards/freelancer/FreelancerProfilePage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/unauthorized" element={<UnauthorizedPage />} />

          {/* Admin Dashboard (Member 1) */}
          <Route element={<ProtectedRoute allowedRoles={['Admin']} />}>
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<AdminOverviewMetricsPage />} />
              <Route path="users" element={<AdminUserDirectoryPage />} />
              <Route path="jobs" element={<AdminJobsPage />} />
              <Route path="jobs/queue" element={<AdminJobModerationQueuePage />} />
              <Route path="projects" element={<AdminProjectOversightPage />} />
              <Route path="categories" element={<AdminCategoriesPage />} />
              <Route path="disputes" element={<AdminDisputesPage />} />
            </Route>
          </Route>

          {/* Client Dashboard (Member 2) */}
          <Route element={<ProtectedRoute allowedRoles={['Client']} />}>
            <Route path="/client" element={<ClientLayout />}>
              <Route index element={<ClientOverview />} />
              <Route path="activity" element={<ClientActivityTimeline />} />
              <Route path="jobs/new" element={<AuthenticatedClientJobCreation />} />
              <Route path="profile" element={<AuthenticatedClientProfile />} />
              <Route path="preferences" element={<AuthenticatedClientPreferences />} />
              <Route path="communication" element={<AuthenticatedClientPreferences />} />
            </Route>
          </Route>

          {/* Freelancer Dashboard (Member 3) */}
          <Route element={<ProtectedRoute allowedRoles={['Freelancer']} />}>
            <Route path="/freelancer" element={<FreelancerLayout />}>
              <Route index element={<FreelancerOverviewPage />} />
              <Route path="jobs" element={<FreelancerJobsPage />} />
              <Route path="jobs/:jobId" element={<FreelancerJobDetailPage />} />
              <Route path="proposals" element={<FreelancerProposalsPage />} />
              <Route path="projects" element={<FreelancerProjectsPage />} />
              <Route path="projects/:projectId" element={<FreelancerProjectDetailPage />} />
              <Route path="profile" element={<FreelancerProfilePage />} />
            </Route>
          </Route>

          {/* Support Dashboard (Member 4) */}
          <Route element={<ProtectedRoute allowedRoles={['Support']} />}>
            <Route path="/support" element={<SupportLayout />}>
              <Route index element={<SupportDashboardPage />} />
              <Route
                path="tickets"
                element={
                  <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
                    <TicketInbox />
                  </div>
                }
              />
              <Route
                path="disputes"
                element={
                  <ModulePlaceholderPage
                    title="Support Disputes"
                    owner="Support Module Owner"
                    description="Dispute triage and escalation workflows will appear here."
                  />
                }
              />
              <Route
                path="safety"
                element={
                  <ModulePlaceholderPage
                    title="Trust & Safety"
                    owner="Support Module Owner"
                    description="Platform safety monitoring and flagged-account reviews will appear here."
                  />
                }
              />
              <Route
                path="*"
                element={
                  <ModulePlaceholderPage
                    title="Support Feature"
                    owner="Support Module Owner"
                    description="Placeholder route for upcoming support workspace sub-pages."
                  />
                }
              />
            </Route>
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
