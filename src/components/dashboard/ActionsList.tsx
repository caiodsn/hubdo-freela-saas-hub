
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Users, 
  FileText, 
  ClipboardList, 
  Banknote, 
  PlusCircle 
} from "lucide-react";

interface Action {
  title: string;
  icon: React.ReactNode;
  href: string;
}

export const ActionsList = () => {
  const actions: Action[] = [
    {
      title: "Cadastrar cliente",
      icon: <Users className="h-6 w-6 text-blue-600" />,
      href: "/clients/new",
    },
    {
      title: "Criar projeto",
      icon: <PlusCircle className="h-6 w-6 text-blue-600" />,
      href: "/projects/new",
    },
    {
      title: "Criar proposta",
      icon: <FileText className="h-6 w-6 text-blue-600" />,
      href: "/proposals/new",
    },
    {
      title: "Criar contrato",
      icon: <ClipboardList className="h-6 w-6 text-blue-600" />,
      href: "/contracts/new",
    },
    {
      title: "Registrar movimentação",
      icon: <Banknote className="h-6 w-6 text-blue-600" />,
      href: "/finances/new",
    },
  ];

  return (
    <Card className="bg-white border-none shadow-sm">
      <CardHeader>
        <CardTitle className="text-xl">O que gostaria de fazer?</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {actions.map((action) => (
            <Button
              key={action.title}
              variant="outline"
              className="flex flex-col h-24 items-center justify-center gap-2 border rounded-lg hover:bg-gray-50"
              asChild
            >
              <a href={action.href}>
                {action.icon}
                <span>{action.title}</span>
              </a>
            </Button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};
