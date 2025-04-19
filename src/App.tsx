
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
import ClientsPage from "./pages/clients/ClientsPage";
import ClientRegisterPage from "./pages/clients/ClientRegisterPage";
import ServicesPage from "./pages/services/ServicesPage";
import NotFound from "./pages/NotFound";
import ContractsPage from "./pages/contracts/ContractsPage";
import UsersManagementPage from "./pages/users/UsersManagementPage";
import { AuthProvider } from "./contexts/AuthContext";
import { useState } from "react";

const AppRoutes = () => {
  return (
    <Routes>
      {/* Auth Routes */}
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/welcome" element={<Welcome />} />
      
      {/* App Routes - Protected with MainLayout */}
      <Route path="/" element={<MainLayout />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/clients" element={<ClientsPage />} />
        <Route path="/clients/register" element={<ClientRegisterPage />} />
        <Route path="/services" element={<ServicesPage />} />
        <Route path="/contracts" element={<ContractsPage />} />
        <Route path="/proposals" element={<Dashboard />} />
        <Route path="/finances" element={<Dashboard />} />
        <Route path="/business-data" element={<Dashboard />} />
        <Route path="/users" element={<UsersManagementPage />} />
        
        {/* Admin Routes */}
        <Route path="/admin" element={<AdminDashboard />} />
      </Route>

      {/* Catch-all Route */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

const App = () => {
  // Create a new QueryClient instance inside the component
  const [queryClient] = useState(() => new QueryClient({
    defaultOptions: {
      queries: {
        retry: 1,
        refetchOnWindowFocus: false
      }
    }
  }));

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
