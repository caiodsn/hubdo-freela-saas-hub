
import { BarChart3, Users, Settings, CreditCard, LogOut, Menu } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarTrigger,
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
    <Sidebar collapsible="icon">
      <SidebarRail />
      <SidebarHeader className="h-16 flex items-center px-6 border-b">
        <h2 className="text-lg font-bold text-brand-primary">Painel Admin</h2>
        <SidebarTrigger className="ml-auto md:hidden">
          <Menu className="h-5 w-5" />
        </SidebarTrigger>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.path}>
                  <SidebarMenuButton asChild tooltip={item.name}>
                    <NavLink
                      to={item.path}
                      className={({ isActive }) =>
                        `flex items-center gap-2 ${isActive ? "bg-brand-primary text-white" : ""}`
                      }
                    >
                      <item.icon className="h-5 w-5" />
                      <span>{item.name}</span>
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="border-t p-4">
        <SidebarMenuButton className="w-full" onClick={handleLogout} disabled={isLoggingOut} tooltip="Sair">
          <LogOut className="h-5 w-5" />
          <span>{isLoggingOut ? 'Saindo...' : 'Sair'}</span>
        </SidebarMenuButton>
      </SidebarFooter>
    </Sidebar>
  );
}
