
import { Routes, Route, Navigate } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { AppSettingsProvider } from "@/contexts/AppSettingsContext";
import { AuthProvider } from "@/contexts/AuthContext";
import Login from "@/pages/auth/Login";
import Register from "@/pages/auth/Register";
import Welcome from "@/pages/auth/Welcome";
import Dashboard from "@/pages/Dashboard";
import AdminDashboard from "@/pages/admin/AdminDashboard";
import AppSettingsPage from "@/pages/settings/AppSettingsPage";
import UsersManagementPage from "@/pages/users/UsersManagementPage";
import PlansPage from "@/pages/admin/PlansPage";
import ClientsPage from "@/pages/clients/ClientsPage";
import ServicesPage from "@/pages/services/ServicesPage";
import ProjectsPage from "@/pages/projects/ProjectsPage";
import ContractsPage from "@/pages/contracts/ContractsPage";
import FinancesPage from "@/pages/finances/FinancesPage";
import BusinessProfileForm from "@/pages/business/BusinessProfileForm";
import BusinessDataPage from "@/pages/business/BusinessDataPage";
import AccessDataForm from "@/pages/business/AccessDataForm";
import SocialAndIdForm from "@/pages/business/SocialAndIdForm";
import { ProjectDetailPage } from "@/components/projects/ProjectDetailPage";
import ProposalsPage from "@/pages/proposals/ProposalsPage";
import ViewProposalPage from "@/pages/proposals/ViewProposalPage";
import EditProposalPage from "@/pages/proposals/EditProposalPage";
import PublicProposalPage from "@/pages/PublicProposalPage";
import NotFound from "@/pages/NotFound";
import ContractTemplatesPage from "@/pages/admin/ContractTemplatesPage";
import { MainLayout } from "@/components/layout/MainLayout";
import CoursesPage from "@/pages/admin/CoursesPage";
import CourseContentPage from "@/pages/admin/CourseContentPage";
import CoursesListPage from "@/pages/courses/CoursesListPage";
import CourseCheckoutPage from "@/pages/courses/CourseCheckoutPage";
import CoursePage from "@/pages/courses/CoursePage";

// Create a client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 0,
      refetchOnWindowFocus: false,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppSettingsProvider>
        <AuthProvider>
          <Routes>
            {/* Auth Routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/welcome" element={<Welcome />} />

            {/* Public Proposal Route */}
            <Route path="/p/:token" element={<PublicProposalPage />} />

            {/* Admin Routes */}
            <Route path="/admin" element={<MainLayout />}>
              <Route index element={<AdminDashboard />} />
              <Route path="settings" element={<AppSettingsPage />} />
              <Route path="users" element={<UsersManagementPage />} />
              <Route path="plans" element={<PlansPage />} />
              <Route path="contract-templates" element={<ContractTemplatesPage />} />
              <Route path="courses" element={<CoursesPage />} />
              <Route path="courses/:id" element={<CourseContentPage />} />
            </Route>

            {/* User Routes */}
            <Route path="/" element={<MainLayout />}>
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/clients" element={<ClientsPage />} />
              <Route path="/services" element={<ServicesPage />} />
              <Route path="/projects" element={<ProjectsPage />} />
              <Route path="/projects/:id" element={<ProjectDetailPage />} />
              <Route path="/contracts" element={<ContractsPage />} />
              <Route path="/finances" element={<FinancesPage />} />
              <Route path="/proposals" element={<ProposalsPage />} />
              <Route path="/proposals/:id/view" element={<ViewProposalPage />} />
              <Route path="/proposals/:id/edit" element={<EditProposalPage />} />
              <Route path="/business/profile" element={<BusinessProfileForm />} />
              <Route path="/business/data" element={<BusinessDataPage />} />
              <Route path="/business/access" element={<AccessDataForm />}/>
              <Route path="/business/social" element={<SocialAndIdForm />}/>
              <Route path="/courses" element={<CoursesListPage />} />
              <Route path="/courses/:id/checkout" element={<CourseCheckoutPage />} />
              <Route path="/courses/:id" element={<CoursePage />} />
            </Route>

            <Route path="*" element={<NotFound />} />
          </Routes>
          <Toaster />
        </AuthProvider>
      </AppSettingsProvider>
    </QueryClientProvider>
  );
}

export default App;
