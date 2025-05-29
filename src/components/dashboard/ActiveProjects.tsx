
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowRightIcon, PlusIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Link } from "react-router-dom";

interface Project {
  id: string;
  title: string;
  client: string;
  status: "pending" | "in_progress" | "completed";
  deadline: string;
}

interface ActiveProjectsProps {
  projects: Project[];
}

export const ActiveProjects = ({ projects }: ActiveProjectsProps) => {
  const statusLabels = {
    in_progress: {
      label: "Em andamento",
      className: "bg-green-100 text-green-800 hover:bg-green-100",
    },
    pending: {
      label: "Pendente",
      className: "bg-yellow-100 text-yellow-800 hover:bg-yellow-100",
    },
    completed: {
      label: "Concluído",
      className: "bg-blue-100 text-blue-800 hover:bg-blue-100",
    },
  };

  return (
    <Card className="bg-white border-none shadow-sm">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-xl">Seus projetos ativos</CardTitle>
        <div className="flex items-center gap-2">
          <Link
            to="/projects"
            className="inline-flex items-center text-sm font-medium text-blue-600 hover:text-blue-800"
          >
            Ver mais <ArrowRightIcon className="ml-1 h-4 w-4" />
          </Link>
        </div>
      </CardHeader>
      <CardContent>
        {projects.length > 0 ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Projeto</TableHead>
                <TableHead>Cliente</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Prazo</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {projects.map((project) => (
                <TableRow key={project.id}>
                  <TableCell className="font-medium">{project.title}</TableCell>
                  <TableCell>{project.client}</TableCell>
                  <TableCell>
                    <Badge
                      variant="secondary"
                      className={
                        statusLabels[project.status]?.className || ""
                      }
                    >
                      {statusLabels[project.status]?.label || project.status}
                    </Badge>
                  </TableCell>
                  <TableCell>{project.deadline}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <p className="text-muted-foreground mb-4">
              Você ainda não tem projetos ativos
            </p>
            <Button asChild>
              <Link to="/projects">
                <PlusIcon className="mr-2 h-4 w-4" /> Criar novo projeto
              </Link>
            </Button>
          </div>
        )}
        {projects.length > 0 && (
          <div className="flex justify-center mt-4">
            <Button asChild variant="outline">
              <Link to="/projects">
                <PlusIcon className="mr-2 h-4 w-4" /> Adicionar novo projeto
              </Link>
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
