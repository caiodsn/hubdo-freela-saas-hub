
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
    <Sidebar collapsible="icon" className="border-r">
      <SidebarRail className="bg-white" />
      <SidebarHeader className="h-16 flex items-center px-4 border-b bg-white">
        <div className="flex items-center gap-2">
          <img 
            src="/logo.svg" 
            alt="Logo" 
            className="h-8 w-8 text-brand-primary group-data-[collapsible=icon]:w-6 group-data-[collapsible=icon]:h-6" 
          />
          <span className="text-xl font-semibold text-brand-primary group-data-[collapsible=icon]:hidden">
            Painel Admin
          </span>
        </div>
        <SidebarTrigger className="ml-auto">
          <Menu className="h-5 w-5" />
        </SidebarTrigger>
      </SidebarHeader>
      <SidebarContent className="py-4">
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.path}>
                  <SidebarMenuButton asChild tooltip={item.name}>
                    <NavLink
                      to={item.path}
                      className={({ isActive }) =>
                        `flex items-center gap-3 px-3 py-3 rounded-md transition-colors ${
                          isActive 
                            ? "bg-brand-primary text-white" 
                            : "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                        }`
                      }
                    >
                      <item.icon className="h-5 w-5" />
                      <span className="font-medium">{item.name}</span>
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="border-t p-4">
        <SidebarMenuButton 
          className="w-full flex items-center gap-3 px-3 py-3 rounded-md text-red-500 hover:bg-red-50 transition-colors" 
          onClick={handleLogout} 
          disabled={isLoggingOut}
          tooltip="Sair"
        >
          <LogOut className="h-5 w-5" />
          <span className="font-medium">{isLoggingOut ? 'Saindo...' : 'Sair'}</span>
        </SidebarMenuButton>
      </SidebarFooter>
    </Sidebar>
  );
}
