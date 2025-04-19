
import { Outlet } from "react-router-dom";
import { useLocation } from "react-router-dom";
import { AdminSidebar } from "./AdminSidebar";
import { UserSidebar } from "./UserSidebar";
import { Header } from "./Header";

export const MainLayout = () => {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');

  return (
    <div className="flex w-full h-screen">
      {isAdminRoute ? <AdminSidebar /> : <UserSidebar />}
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        <Header />
        <main className="flex-1 p-6 md:p-8 lg:p-10 overflow-auto bg-gray-50">
          <div className="mx-auto max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};
