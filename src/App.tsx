import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { MainLayout } from "./components/layout/MainLayout";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import Welcome from "./pages/auth/Welcome";
import Dashboard from "./pages/Dashboard";
import AdminDashboard from "./pages/admin/AdminDashboard";
import PlansPage from "./pages/admin/PlansPage";
import ContractTemplatesPage from "./pages/admin/ContractTemplatesPage";
import ClientsPage from "./pages/clients/ClientsPage";
import ServicesPage from "./pages/services/ServicesPage";
import ProposalsPage from "./pages/proposals/ProposalsPage";
import ViewProposalPage from "./pages/proposals/ViewProposalPage";
import EditProposalPage from "./pages/proposals/EditProposalPage";
import BusinessDataPage from "./pages/business/BusinessDataPage";
import NotFound from "./pages/NotFound";
import UsersManagementPage from "./pages/users/UsersManagementPage";
import FinancesPage from "./pages/finances/FinancesPage";
import PublicProposalPage from "./pages/PublicProposalPage";
import ProjectsPage from "./pages/projects/ProjectsPage";
import { ProjectDetailPage } from "./components/projects/ProjectDetailPage";
import ContractsPage from "./pages/contracts/ContractsPage";
import { AuthProvider } from "./contexts/AuthContext";
import AppSettingsPage from "./pages/settings/AppSettingsPage";
import { AppSettingsProvider } from "./contexts/AppSettingsContext";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false
    }
  }
});

const AppRoutes = () => {
  return (
    <Routes>
      {/* Auth Routes */}
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/welcome" element={<Welcome />} />
      
      {/* Public Proposal Page */}
      <Route path="/proposta/:token" element={<PublicProposalPage />} />
      
      {/* App Routes - Protected with MainLayout */}
      <Route path="/" element={<MainLayout />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/clients" element={<ClientsPage />} />
        <Route path="/services" element={<ServicesPage />} />
        <Route path="/proposals" element={<ProposalsPage />} />
        <Route path="/proposals/view/:id" element={<ViewProposalPage />} />
        <Route path="/proposals/edit/:id" element={<EditProposalPage />} />
        <Route path="/finances" element={<FinancesPage />} />
        <Route path="/business-data" element={<BusinessDataPage />} />
        <Route path="/users" element={<UsersManagementPage />} />
        <Route path="/contracts" element={<ContractsPage />} />
        
        {/* Projects Routes */}
        <Route path="/projects" element={<ProjectsPage />} />
        <Route path="/projects/:id" element={<ProjectDetailPage />} />
        
        {/* Admin Routes */}
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/users" element={<UsersManagementPage />} />
        <Route path="/admin/plans" element={<PlansPage />} />
        <Route path="/admin/settings" element={<AppSettingsPage />} />
        <Route path="/admin/contract-templates" element={<ContractTemplatesPage />} />
      </Route>

      {/* Catch-all Route */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

const App = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <AppSettingsProvider>
            <Toaster />
            <Sonner />
            <BrowserRouter>
              <AppRoutes />
            </BrowserRouter>
          </AppSettingsProvider>
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
