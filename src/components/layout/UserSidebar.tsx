import { 
  LayoutDashboard, Users, Calendar, FileText, 
  Briefcase, Files, Package, Wallet, LogOut, Menu
} from "lucide-react";
import { NavLink, useNavigate } from "react-router-dom";
import { isSubscriber, isAdmin, logout } from "@/helpers/auth";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

const navItems = [
  { 
    name: "Início", 
    path: "/dashboard", 
    icon: LayoutDashboard,
    requiredRole: ['subscriber', 'limited_access', 'admin_staff', 'admin']
  },
  { 
    name: "Clientes", 
    path: "/clients", 
    icon: Users,
    requiredRole: ['subscriber', 'limited_access', 'admin']
  },
  { 
    name: "Calendário", 
    path: "/calendar", 
    icon: Calendar,
    requiredRole: ['subscriber', 'limited_access', 'admin']
  },
  { 
    name: "Projetos", 
    path: "/projects", 
    icon: Briefcase,
    requiredRole: ['subscriber', 'limited_access', 'admin']
  },
  { 
    name: "Propostas", 
    path: "/proposals", 
    icon: Files,
    requiredRole: ['subscriber', 'limited_access', 'admin']
  },
  { 
    name: "Contratos", 
    path: "/contracts", 
    icon: FileText,
    requiredRole: ['subscriber', 'limited_access', 'admin']
  },
  { 
    name: "Serviços", 
    path: "/services", 
    icon: Package,
    requiredRole: ['subscriber', 'limited_access', 'admin']
  },
  { 
    name: "Finanças", 
    path: "/finances", 
    icon: Wallet,
    requiredRole: ['subscriber', 'limited_access', 'admin']
  }
];

export function UserSidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleLogout = async () => {
    try {
      setIsLoggingOut(true);
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('Erro ao fazer logout:', error);
      toast({
        title: "Erro ao sair",
        description: "Não foi possível fazer logout. Tente novamente.",
        variant: "destructive"
      });
    } finally {
      setIsLoggingOut(false);
    }
  };

  const toggleSidebar = () => {
    setCollapsed(!collapsed);
  };

  const filteredNavItems = navItems.filter(item => {
    if (isAdmin()) return true;
    if (isSubscriber()) return item.requiredRole.includes('subscriber');
    return item.requiredRole.includes('limited_access');
  });
  
  return (
    <aside 
      className={cn(
        "flex flex-col h-screen transition-all duration-300 bg-[#f7f7ff] border-r",
        collapsed ? "w-[70px]" : "w-[240px]"
      )}
    >
      <div className="flex-1 flex flex-col py-3">
        <div className="px-3 mb-4">
          <button 
            onClick={toggleSidebar} 
            className="w-full flex items-center justify-center p-2 rounded-full hover:bg-gray-200 transition-colors"
          >
            <Menu size={24} />
          </button>
        </div>
        
        <nav className="flex-1 overflow-y-auto">
          <ul className="flex flex-col gap-1 px-2">
            {filteredNavItems.map((item) => (
              <li key={item.path}>
                <NavLink
                  to={item.path}
                  className={({ isActive }) =>
                    cn(
                      "flex items-center rounded-xl transition-colors",
                      collapsed ? "justify-center p-3" : "px-4 py-3 gap-4",
                      isActive 
                        ? "bg-brand-primary text-white" 
                        : "hover:bg-gray-200 text-gray-700"
                    )
                  }
                >
                  <item.icon size={24} />
                  {!collapsed && <span className="font-medium text-base">{item.name}</span>}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      
      <div className="border-t p-2">
        <button 
          className={cn(
            "flex items-center rounded-xl p-2 transition-colors hover:bg-gray-200 w-full",
            collapsed ? "justify-center" : "px-4 gap-4"
          )}
          onClick={toggleSidebar}
        >
          <Menu size={24} />
          {!collapsed && <span className="font-medium text-base">Colapsar</span>}
        </button>
        
        <button 
          className={cn(
            "flex items-center rounded-xl p-2 mt-1 text-red-500 hover:bg-red-50 transition-colors w-full",
            collapsed ? "justify-center" : "px-4 gap-4"
          )}
          onClick={handleLogout} 
          disabled={isLoggingOut}
        >
          <LogOut size={24} />
          {!collapsed && (
            <span className="font-medium text-base">
              {isLoggingOut ? 'Saindo...' : 'Sair'}
            </span>
          )}
        </button>
      </div>
    </aside>
  );
}
