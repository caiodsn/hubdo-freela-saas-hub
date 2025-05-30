import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Project, ProjectTask, ProjectFile } from "@/types";
import { Briefcase, Calendar, CheckCircle, Edit, FileText, Link, PlusCircle, Trash2, Upload } from "lucide-react";
import { ProjectDialog } from "./ProjectDialog";
import { ProjectTaskDialog } from "./ProjectTaskDialog";
import { formatDate } from "@/helpers/dateUtils";
import { useProjectTasksPersistence } from "@/hooks/useProjectTasksPersistence";

// Sample data - would come from API in real app
const initialTasks: ProjectTask[] = [
  { 
    id: '1', 
    project_id: '1', 
    title: 'Setup inicial', 
    description: 'Configurar ambiente de trabalho', 
    status: 'done',
    completed: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  { 
    id: '2', 
    project_id: '1', 
    title: 'Design de UI', 
    description: 'Criar wireframes e protótipos', 
    status: 'done', 
    completed: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  { 
    id: '3', 
    project_id: '1', 
    title: 'Desenvolvimento frontend', 
    description: 'Implementar componentes React', 
    status: 'in_progress',
    completed: false,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  { 
    id: '4', 
    project_id: '1', 
    title: 'Testes', 
    description: 'Realizar testes de usabilidade', 
    status: 'todo',
    completed: false,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }
];

const initialFiles: ProjectFile[] = [
  { 
    id: '1', 
    project_id: '1', 
    filename: 'briefing.pdf', 
    file_url: '#',
    file_type: 'application/pdf',
    size: 1024,
    uploaded_at: new Date().toISOString(),
    type: 'application/pdf', 
    url: '#',
    name: 'briefing.pdf',
    uploadedAt: new Date().toISOString()
  },
  { 
    id: '2', 
    project_id: '1', 
    filename: 'mockup.png', 
    file_url: '#',
    file_type: 'image/png',
    size: 2048,
    uploaded_at: new Date().toISOString(),
    type: 'image/png', 
    url: '#',
    name: 'mockup.png',
    uploadedAt: new Date().toISOString()
  }
];

export function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  const [project, setProject] = useState<Project | null>(null);
  const [files, setFiles] = useState<ProjectFile[]>([]);
  const [isProjectDialogOpen, setIsProjectDialogOpen] = useState(false);
  const [isTaskDialogOpen, setIsTaskDialogOpen] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState<ProjectTask | null>(null);

  // Use the persistence hook for tasks
  const {
    tasks,
    addTask,
    updateTask,
    deleteTask,
    toggleTaskCompletion,
  } = useProjectTasksPersistence(id || '1', initialTasks);

  // In a real app, fetch project data from API
  useEffect(() => {
    // Mock fetch
    const mockProject: Project = {
      id: "1",
      title: "Campanha Redes Sociais Q3",
      client_id: "client-1",
      status: "in_progress",
      deadline: new Date().toISOString(),
      description: "Campanha para o terceiro trimestre com foco em engajamento e conversão. Inclui criação de conteúdo, design de peças e análise de métricas.",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      clientId: "client-1",
      userId: "user-1",
      startDate: new Date().toISOString(),
      endDate: new Date(new Date().setMonth(new Date().getMonth() + 2)).toISOString(),
    };
    
    setProject(mockProject);
    setFiles(initialFiles);
  }, [id]);

  if (!project) {
    return <div>Carregando...</div>;
  }

  const completedTasks = tasks.filter(task => task.completed).length;
  const progress = tasks.length > 0 ? Math.round((completedTasks / tasks.length) * 100) : 0;

  const handleUpdateProject = (updatedProject: Project) => {
    setProject(updatedProject);
    setIsProjectDialogOpen(false);
  };

  const handleSaveTask = (task: ProjectTask) => {
    if (taskToEdit) {
      updateTask(task.id, task);
    } else {
      addTask(task);
    }
    setIsTaskDialogOpen(false);
    setTaskToEdit(null);
  };

  const handleEditTask = (task: ProjectTask) => {
    setTaskToEdit(task);
    setIsTaskDialogOpen(true);
  };

  const handleDeleteTask = (taskId: string) => {
    deleteTask(taskId);
  };

  const handleToggleTaskStatus = (taskId: string) => {
    toggleTaskCompletion(taskId);
  };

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

  const getTaskStatusBadgeColor = (status: string) => {
    switch(status) {
      case 'todo':
        return 'bg-gray-100 text-gray-800';
      case 'in_progress':
        return 'bg-blue-100 text-blue-800';
      case 'review':
        return 'bg-yellow-100 text-yellow-800';
      case 'done':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getTaskStatusText = (status: string) => {
    switch(status) {
      case 'todo':
        return 'A Fazer';
      case 'in_progress':
        return 'Em Andamento';
      case 'review':
        return 'Revisão';
      case 'done':
        return 'Concluído';
      default:
        return 'A Fazer';
    }
  };

  const formatFileDate = (file: ProjectFile): string => {
    const dateString = file.uploaded_at || file.uploadedAt;
    return dateString ? formatDate(dateString) : 'Data não disponível';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold">{project.title}</h1>
            <Badge className={getStatusBadgeColor(project.status)}>
              {getStatusText(project.status)}
            </Badge>
          </div>
          <p className="text-muted-foreground">{project.description}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setIsProjectDialogOpen(true)}>
            <Edit className="mr-2 h-4 w-4" /> Editar
          </Button>
          <Button variant="destructive" onClick={() => navigate('/projects')}>
            <Trash2 className="mr-2 h-4 w-4" /> Excluir
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Detalhes</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center">
              <Calendar className="h-4 w-4 mr-2 text-muted-foreground" />
              <div className="text-sm">
                <span className="text-muted-foreground">Início: </span>
                {project.startDate ? formatDate(project.startDate) : 'Não definido'}
              </div>
            </div>
            <div className="flex items-center">
              <Calendar className="h-4 w-4 mr-2 text-muted-foreground" />
              <div className="text-sm">
                <span className="text-muted-foreground">Previsão: </span>
                {project.endDate ? formatDate(project.endDate) : 'Não definido'}
              </div>
            </div>
            <div className="flex items-center">
              <Link className="h-4 w-4 mr-2 text-muted-foreground" />
              <div className="text-sm">
                <span className="text-muted-foreground">Cliente: </span>
                {project.clientId ? 'Empresa ABC' : 'Não vinculado'}
              </div>
            </div>
            <div className="pt-2">
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm font-medium">Progresso</span>
                <span className="text-sm text-muted-foreground">{progress}%</span>
              </div>
              <Progress value={progress} className="h-2" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="tasks" className="w-full">
        <TabsList>
          <TabsTrigger value="tasks">Tarefas</TabsTrigger>
          <TabsTrigger value="files">Arquivos</TabsTrigger>
        </TabsList>
        
        <TabsContent value="tasks" className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">Tarefas</h2>
            <Button onClick={() => {
              setTaskToEdit(null);
              setIsTaskDialogOpen(true);
            }}>
              <PlusCircle className="mr-2 h-4 w-4" /> Nova Tarefa
            </Button>
          </div>
          
          {tasks.length === 0 ? (
            <Card>
              <CardContent className="py-8 text-center">
                <p className="text-muted-foreground">Nenhuma tarefa cadastrada para este projeto.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-2">
              {tasks.map(task => (
                <Card key={task.id} className={task.completed ? 'bg-green-50' : ''}>
                  <CardContent className="p-4 flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <Checkbox 
                        checked={task.completed} 
                        onCheckedChange={() => handleToggleTaskStatus(task.id)}
                      />
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <p className={`font-medium ${task.completed ? 'line-through text-muted-foreground' : ''}`}>
                            {task.title}
                          </p>
                          <Badge variant="outline" className={getTaskStatusBadgeColor(task.status)}>
                            {getTaskStatusText(task.status)}
                          </Badge>
                        </div>
                        {task.description && (
                          <p className="text-sm text-muted-foreground">{task.description}</p>
                        )}
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <Button variant="ghost" size="sm" onClick={() => handleEditTask(task)}>
                        <Edit className="h-4 w-4" />
                        <span className="sr-only">Editar</span>
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => handleDeleteTask(task.id)}>
                        <Trash2 className="h-4 w-4 text-red-500" />
                        <span className="sr-only">Excluir</span>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
        
        <TabsContent value="files" className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">Arquivos</h2>
            <Button>
              <Upload className="mr-2 h-4 w-4" /> Enviar Arquivo
            </Button>
          </div>
          
          {files.length === 0 ? (
            <Card>
              <CardContent className="py-8 text-center">
                <p className="text-muted-foreground">Nenhum arquivo adicionado a este projeto.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {files.map(file => (
                <Card key={file.id}>
                  <CardContent className="p-4 flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <FileText className="h-8 w-8 text-blue-500" />
                      <div>
                        <p className="font-medium">{file.filename || file.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {formatFileDate(file)}
                        </p>
                      </div>
                    </div>
                    <Button variant="ghost" size="sm">
                      <Trash2 className="h-4 w-4 text-red-500" />
                      <span className="sr-only">Excluir</span>
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      <ProjectDialog
        isOpen={isProjectDialogOpen}
        onClose={() => setIsProjectDialogOpen(false)}
        onSave={handleUpdateProject}
        project={project}
      />

      <ProjectTaskDialog
        isOpen={isTaskDialogOpen}
        onClose={() => {
          setIsTaskDialogOpen(false);
          setTaskToEdit(null);
        }}
        onSave={handleSaveTask}
        task={taskToEdit}
        projectId={project.id}
      />
    </div>
  );
}
