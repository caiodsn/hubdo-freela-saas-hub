import { BarChart3, Users, Settings, CreditCard, LogOut, ChevronLeft } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarFooter,
  SidebarRail,
} from "@/components/ui/sidebar";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useState } from "react";

const navItems = [
  {
    name: "Início", 
    path: "/admin", 
    icon: BarChart3 
  },
  { 
    name: "Usuários", 
    path: "/admin/users", 
    icon: Users 
  },
  { 
    name: "Planos", 
    path: "/admin/plans", 
    icon: CreditCard 
  },
  { 
    name: "Configurações", 
    path: "/admin/settings", 
    icon: Settings 
  }
];

export function AdminSidebar() {
  const { signOut } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      setIsLoggingOut(true);
      await signOut();
      navigate('/login');
    } catch (error) {
      console.error("Error signing out:", error);
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <Sidebar collapsible="icon" className="border-r w-[280px] group-data-[collapsible=icon]:w-[70px]">
      <SidebarRail className="bg-[#f7f7ff]" />
      <SidebarContent className="py-8 bg-[#f7f7ff]">
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.path}>
                  <SidebarMenuButton asChild tooltip={item.name}>
                    <NavLink
                      to={item.path}
                      className={({ isActive }) =>
                        `flex items-center gap-6 px-8 py-5 rounded-md transition-colors text-lg group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-4 ${
                          isActive 
                            ? "bg-brand-primary text-white" 
                            : "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                        }`
                      }
                    >
                      <item.icon className="h-9 w-9" />
                      <span className="font-medium text-xl">{item.name}</span>
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="border-t p-6 bg-[#f7f7ff] flex flex-col gap-4">
        <SidebarMenuButton 
          className="w-full flex items-center gap-4 px-6 py-4 rounded-md hover:bg-gray-200 transition-colors group-data-[collapsible=icon]:justify-center" 
          tooltip="Colapsar"
        >
          <ChevronLeft className="h-9 w-9" />
          <span className="font-medium text-xl">Colapsar</span>
        </SidebarMenuButton>
        <SidebarMenuButton 
          className="w-full flex items-center gap-4 px-6 py-4 rounded-md text-red-500 hover:bg-red-50 transition-colors group-data-[collapsible=icon]:justify-center" 
          onClick={handleLogout} 
          disabled={isLoggingOut}
          tooltip="Sair"
        >
          <LogOut className="h-9 w-9" />
          <span className="font-medium text-xl">{isLoggingOut ? 'Saindo...' : 'Sair'}</span>
        </SidebarMenuButton>
      </SidebarFooter>
    </Sidebar>
  );
}
