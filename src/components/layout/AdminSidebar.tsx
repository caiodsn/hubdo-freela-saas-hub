
import { BarChart3, Users, Settings, CreditCard, LogOut, Menu } from "lucide-react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useState } from "react";
import { cn } from "@/lib/utils";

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
  const [collapsed, setCollapsed] = useState(false);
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

  const toggleSidebar = () => {
    setCollapsed(!collapsed);
  };

  return (
    <aside 
      className={cn(
        "h-screen flex flex-col transition-all duration-300 bg-[#f7f7ff] border-r",
        collapsed ? "w-[80px]" : "w-[280px]"
      )}
    >
      {/* Main Navigation */}
      <div className="flex-1 flex flex-col py-8">
        <div className="px-4 mb-8">
          <button 
            onClick={toggleSidebar} 
            className="w-full flex items-center justify-center p-2 rounded-full hover:bg-gray-200 transition-colors"
          >
            <Menu size={28} />
          </button>
        </div>
        
        <nav className="flex-1">
          <ul className="flex flex-col gap-2 px-3">
            {navItems.map((item) => (
              <li key={item.path}>
                <NavLink
                  to={item.path}
                  className={({ isActive }) =>
                    cn(
                      "flex items-center rounded-xl transition-colors",
                      collapsed ? "justify-center p-4" : "px-6 py-5 gap-6",
                      isActive 
                        ? "bg-brand-primary text-white" 
                        : "hover:bg-gray-200 text-gray-700"
                    )
                  }
                >
                  <item.icon size={32} />
                  {!collapsed && <span className="font-medium text-xl">{item.name}</span>}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      
      {/* Footer */}
      <div className="border-t p-4 flex flex-col gap-3">
        <button 
          className={cn(
            "flex items-center rounded-xl p-4 transition-colors hover:bg-gray-200",
            collapsed ? "justify-center" : "px-6 gap-6"
          )}
          onClick={toggleSidebar}
          aria-label="Toggle sidebar"
        >
          <Menu size={28} />
          {!collapsed && <span className="font-medium text-xl">Colapsar</span>}
        </button>
        
        <button 
          className={cn(
            "flex items-center rounded-xl p-4 text-red-500 hover:bg-red-50 transition-colors",
            collapsed ? "justify-center" : "px-6 gap-6"
          )}
          onClick={handleLogout} 
          disabled={isLoggingOut}
        >
          <LogOut size={28} />
          {!collapsed && (
            <span className="font-medium text-xl">
              {isLoggingOut ? 'Saindo...' : 'Sair'}
            </span>
          )}
        </button>
      </div>
    </aside>
  );
}
