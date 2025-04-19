
import { Outlet } from "react-router-dom";
import { useLocation } from "react-router-dom";
import { SidebarProvider } from "@/components/ui/sidebar";
import { AdminSidebar } from "./AdminSidebar";
import { UserSidebar } from "./UserSidebar";
import { Header } from "./Header";

export const MainLayout = () => {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');

  return (
    <SidebarProvider defaultOpen={false}>
      <div className="min-h-screen flex w-full">
        {isAdminRoute ? <AdminSidebar /> : <UserSidebar />}
        <div className="flex-1 flex flex-col">
          <Header />
          <div className="flex-1 p-6 md:p-8 lg:p-10 overflow-auto">
            <div className="mx-auto max-w-7xl">
              <Outlet />
            </div>
          </div>
        </div>
      </div>
    </SidebarProvider>
  );
};
