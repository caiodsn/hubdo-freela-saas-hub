
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Users, LayoutGrid, FileText, Package } from 'lucide-react';
import { cn } from '@/lib/utils';
import { isAdmin } from '@/helpers/auth';

export function AdminSidebar() {
  const location = useLocation();
  const currentPath = location.pathname;
  
  const sidebarItems = [
    {
      title: "Dashboard",
      path: "/admin/dashboard",
      icon: <LayoutGrid className="mr-2 h-4 w-4" />
    },
    {
      title: "Usuários",
      path: "/admin/users",
      icon: <Users className="mr-2 h-4 w-4" />
    },
    {
      title: "Planos",
      path: "/admin/plans",
      icon: <Package className="mr-2 h-4 w-4" />
    },
    {
      title: "Modelos de Contratos",
      path: "/admin/templates",
      icon: <FileText className="mr-2 h-4 w-4" />
    }
  ];
  
  return (
    <div className="h-full bg-white border-r border-gray-200 w-64 p-4">
      <div className="mb-6 px-2">
        <h2 className="text-lg font-bold">Painel Admin</h2>
      </div>
      <div className="space-y-1">
        {sidebarItems.map((item, index) => (
          <Link
            key={index}
            to={item.path}
            className={cn(
              "flex items-center rounded-md px-3 py-2 text-sm transition-colors",
              currentPath === item.path 
                ? "bg-primary text-white" 
                : "hover:bg-muted"
            )}
          >
            {item.icon}
            <span>{item.title}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}

export default AdminSidebar;
