
import { NavLink } from "react-router-dom";
import { cn } from "@/lib/utils";
import {
  BarChart3,
  Users,
  FileText,
  ClipboardList,
  Banknote,
  LayoutDashboard,
  PackageOpen,
  LogOut
} from "lucide-react";

interface SidebarProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

export const Sidebar = ({ isOpen, setIsOpen }: SidebarProps) => {
  const navItems = [
    { 
      name: "Início", 
      path: "/dashboard", 
      icon: <LayoutDashboard className="h-5 w-5" /> 
    },
    { 
      name: "Clientes", 
      path: "/clients", 
      icon: <Users className="h-5 w-5" /> 
    },
    { 
      name: "Serviços", 
      path: "/services", 
      icon: <PackageOpen className="h-5 w-5" /> 
    },
    { 
      name: "Contratos", 
      path: "/contracts", 
      icon: <ClipboardList className="h-5 w-5" /> 
    },
    { 
      name: "Propostas", 
      path: "/proposals", 
      icon: <FileText className="h-5 w-5" /> 
    },
    { 
      name: "Finanças", 
      path: "/finances", 
      icon: <Banknote className="h-5 w-5" /> 
    },
    { 
      name: "Dados de Negócio", 
      path: "/business-data", 
      icon: <BarChart3 className="h-5 w-5" /> 
    }
  ];

  return (
    <aside
      className={cn(
        "fixed inset-y-0 left-0 z-50 w-64 transform bg-white shadow-lg transition-transform duration-300 ease-in-out md:relative md:translate-x-0",
        isOpen ? "translate-x-0" : "-translate-x-full"
      )}
    >
      <div className="flex h-full flex-col">
        <div className="flex h-16 items-center border-b px-6">
          <h2 className="text-lg font-bold text-brand-primary">HubdoFreela</h2>
        </div>
        <nav className="flex-1 overflow-y-auto p-4">
          <ul className="space-y-1">
            {navItems.map((item) => (
              <li key={item.path}>
                <NavLink
                  to={item.path}
                  className={({ isActive }) =>
                    cn(
                      "flex items-center rounded-md px-3 py-2 text-sm font-medium",
                      isActive
                        ? "bg-brand-primary text-white"
                        : "text-gray-700 hover:bg-gray-100"
                    )
                  }
                >
                  {item.icon}
                  <span className="ml-3">{item.name}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="border-t p-4">
          <button
            className="flex w-full items-center rounded-md px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
            onClick={() => {/* Add logout logic here */}}
          >
            <LogOut className="h-5 w-5" />
            <span className="ml-3">Sair</span>
          </button>
        </div>
      </div>
    </aside>
  );
};
