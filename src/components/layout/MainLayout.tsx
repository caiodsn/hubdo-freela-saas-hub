
import { ReactNode } from "react";
import { Outlet } from "react-router-dom";
import { useLocation } from "react-router-dom";
import { AdminSidebar } from "./AdminSidebar";
import { UserSidebar } from "./UserSidebar";
import { Header } from "./Header";

interface MainLayoutProps {
  children?: ReactNode;
}

export function MainLayout({ children }: MainLayoutProps) {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');

  return (
    <div className="flex w-full min-h-screen bg-gray-50">
      <div className="h-screen sticky top-0">
        {isAdminRoute ? <AdminSidebar /> : <UserSidebar />}
      </div>
      <div className="flex-1 flex flex-col min-h-screen">
        <Header />
        <main className="flex-1 p-6 md:p-8 lg:p-10 overflow-auto">
          <div className="mx-auto max-w-7xl">
            {children || <Outlet />}
          </div>
        </main>
      </div>
    </div>
  );
}

export default MainLayout;
