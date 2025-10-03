
import {
  Home,
  Users,
  Wrench,
  FileText,
  FileSignature,
  FolderOpen,
  Layout,
  DollarSign,
  Settings,
  BookOpen,
  ShoppingCart,
  Building,
  LogOut,
  UserCircle,
} from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";

interface SidebarProps {
  className?: string;
}

const UserSidebar = ({ className }: SidebarProps) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { signOut, user } = useAuth();

  const menuItems = [
    { icon: Home, label: "Dashboard", href: "/dashboard" },
    { icon: Users, label: "Clientes", href: "/clients" },
    { icon: Wrench, label: "Serviços", href: "/services" },
    { icon: FileText, label: "Propostas", href: "/proposals" },
    { icon: FileSignature, label: "Contratos", href: "/contracts" },
    { icon: FolderOpen, label: "Projetos", href: "/projects" },
    { icon: Layout, label: "Kanban", href: "/kanban" },
    { icon: DollarSign, label: "Financeiro", href: "/finances" },
    { icon: Building, label: "Dados da Empresa", href: "/business" },
    { icon: ShoppingCart, label: "Loja de Cursos", href: "/courses/store" },
    { icon: BookOpen, label: "Meus Cursos", href: "/courses/my-courses" },
    { icon: Settings, label: "Configurações", href: "/settings" },
  ];

  const handleSignOut = async () => {
    await signOut();
    navigate("/login");
  };

  return (
    <div className={`flex flex-col w-64 border-r bg-background ${className}`}>
      <div className="flex flex-col gap-4 h-auto p-6 border-b">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <UserCircle className="w-5 h-5 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-sm truncate">{user?.name || 'Usuário'}</h3>
            <p className="text-xs text-muted-foreground">Painel de Controle</p>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="w-full justify-start gap-2"
          onClick={handleSignOut}
        >
          <LogOut className="w-4 h-4" />
          Sair
        </Button>
      </div>
      <div className="flex-1 p-4">
        <nav className="grid gap-1">
          {menuItems.map((item) => (
            <Button
              key={item.href}
              variant="ghost"
              className={`w-full justify-start font-normal ${
                location.pathname === item.href 
                  ? "bg-accent text-accent-foreground" 
                  : "hover:bg-accent/50"
              }`}
              onClick={() => navigate(item.href)}
            >
              <item.icon className="mr-2 h-4 w-4" />
              {item.label}
            </Button>
          ))}
        </nav>
      </div>
    </div>
  );
};

export default UserSidebar;
