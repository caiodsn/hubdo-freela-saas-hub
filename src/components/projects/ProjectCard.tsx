
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Project, ProjectTask } from '@/types';
import { CheckCircle, FileText, Trash2, Calendar, Edit, Link } from 'lucide-react';

interface ProjectCardProps {
  project: Project;
  onEdit: () => void;
  onDelete: () => void;
}

export function ProjectCard({ project, onEdit, onDelete }: ProjectCardProps) {
  // Sample tasks for the project (would come from the backend in a real app)
  const tasks: ProjectTask[] = [
    { 
      id: '1', 
      project_id: project.id, 
      title: 'Setup inicial', 
      description: 'Configurar ambiente de trabalho', 
      status: 'completed', 
      completed: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      projectId: project.id
    },
    { 
      id: '2', 
      project_id: project.id, 
      title: 'Design de UI', 
      description: 'Criar wireframes e protótipos', 
      status: 'completed', 
      completed: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      projectId: project.id
    },
    { 
      id: '3', 
      project_id: project.id, 
      title: 'Desenvolvimento frontend', 
      description: 'Implementar componentes React', 
      status: 'in_progress', 
      completed: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      projectId: project.id
    },
    { 
      id: '4', 
      project_id: project.id, 
      title: 'Testes', 
      description: 'Realizar testes de usabilidade', 
      status: 'pending', 
      completed: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      projectId: project.id
    }
  ];
  
  const completedTasks = tasks.filter(task => task.completed).length;
  const totalTasks = tasks.length;
  const progress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const getStatusBadgeColor = (status: string) => {
    switch(status) {
      case 'pending':
        return 'bg-amber-100 text-amber-800';
      case 'in_progress':
        return 'bg-blue-100 text-blue-800';
      case 'completed':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status: string) => {
    switch(status) {
      case 'pending':
        return 'Pendente';
      case 'in_progress':
        return 'Em andamento';
      case 'completed':
        return 'Concluído';
      default:
        return 'Não iniciado';
    }
  };

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="pb-2">
        <div className="flex justify-between items-start">
          <CardTitle className="text-lg font-semibold">{project.title}</CardTitle>
          <div className={`text-xs font-medium px-2 py-1 rounded ${getStatusBadgeColor(project.status)}`}>
            {getStatusText(project.status)}
          </div>
        </div>
      </CardHeader>
      <CardContent className="flex-1">
        <div className="text-sm text-muted-foreground mb-4">
          {project.description}
        </div>
        
        <div className="space-y-4">
          <div>
            <div className="text-sm font-medium mb-1">Progresso</div>
            <div className="flex items-center gap-2">
              <Progress value={progress} className="h-2" />
              <span className="text-xs text-muted-foreground">{progress}%</span>
            </div>
          </div>
          
          <div className="flex items-center text-sm text-muted-foreground">
            <Calendar className="h-4 w-4 mr-1" />
            <span>Previsão: {project.endDate ? format(new Date(project.endDate), 'dd/MM/yyyy', { locale: ptBR }) : 'Não definido'}</span>
          </div>
          
          <div className="flex items-center text-sm text-muted-foreground">
            <Link className="h-4 w-4 mr-1" />
            <span>Cliente: {project.clientId || 'Não vinculado'}</span>
          </div>
          
          <div className="space-y-1">
            <div className="text-sm font-medium">Tarefas ({completedTasks}/{totalTasks})</div>
            <ul className="text-xs space-y-1">
              {tasks.slice(0, 3).map(task => (
                <li key={task.id} className="flex items-center">
                  <div className={`mr-1 ${task.completed ? 'text-green-500' : 'text-gray-400'}`}>
                    <CheckCircle className="h-3 w-3" />
                  </div>
                  <span className={task.completed ? 'line-through text-muted-foreground' : ''}>{task.title}</span>
                </li>
              ))}
              {tasks.length > 3 && (
                <li className="text-xs text-muted-foreground">
                  + {tasks.length - 3} outras tarefas
                </li>
              )}
            </ul>
          </div>
        </div>
      </CardContent>
      <CardFooter className="pt-2 border-t flex justify-between">
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <FileText className="h-4 w-4" />
            <span className="sr-only">Anexos</span>
          </Button>
          <Button variant="outline" size="sm" onClick={onEdit}>
            <Edit className="h-4 w-4" />
            <span className="sr-only">Editar</span>
          </Button>
        </div>
        <Button variant="outline" size="sm" onClick={onDelete} className="text-red-500 hover:text-red-600">
          <Trash2 className="h-4 w-4" />
          <span className="sr-only">Excluir</span>
        </Button>
      </CardFooter>
    </Card>
  );
}
