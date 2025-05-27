
import React, { useState } from 'react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { ProjectSummary } from '@/components/projects/ProjectSummary';
import { ProjectList } from '@/components/projects/ProjectList';
import { Button } from '@/components/ui/button';
import { PlusCircle } from 'lucide-react';
import { ProjectDialog } from '@/components/projects/ProjectDialog';
import { Project } from '@/types';
import { useToast } from '@/components/ui/use-toast';

// Sample projects data (replace with API calls later)
const initialProjects: Project[] = [
  {
    id: "1",
    title: "Campanha Redes Sociais Q3",
    client_id: "client-1",
    clientId: "client-1",
    user_id: "user-1",
    userId: "user-1",
    startDate: new Date().toISOString(),
    endDate: new Date(new Date().setMonth(new Date().getMonth() + 2)).toISOString(),
    deadline: new Date(new Date().setMonth(new Date().getMonth() + 2)).toISOString(),
    status: "in_progress",
    description: "Campanha para o terceiro trimestre",
    createdAt: new Date().toISOString(),
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: "2",
    title: "Website Institucional",
    client_id: "client-2",
    clientId: "client-2",
    user_id: "user-1",
    userId: "user-1",
    startDate: new Date().toISOString(),
    endDate: new Date(new Date().setMonth(new Date().getMonth() + 3)).toISOString(),
    deadline: new Date(new Date().setMonth(new Date().getMonth() + 3)).toISOString(),
    status: "pending",
    description: "Desenvolvimento de website institucional",
    createdAt: new Date().toISOString(),
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: "3",
    title: "Identidade Visual",
    client_id: "client-3",
    clientId: "client-3",
    user_id: "user-1",
    userId: "user-1",
    startDate: new Date(new Date().setMonth(new Date().getMonth() - 1)).toISOString(),
    endDate: new Date(new Date().setDate(new Date().getDate() + 10)).toISOString(),
    deadline: new Date(new Date().setDate(new Date().getDate() + 10)).toISOString(),
    status: "completed",
    description: "Desenvolvimento de identidade visual",
    createdAt: new Date().toISOString(),
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }
];

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [projectToEdit, setProjectToEdit] = useState<Project | null>(null);
  const { toast } = useToast();

  const handleCreateProject = (project: Project) => {
    if (projectToEdit) {
      // Update existing project
      const updatedProjects = projects.map(p => p.id === project.id ? project : p);
      setProjects(updatedProjects);
      setProjectToEdit(null);
      toast({
        title: "Projeto atualizado",
        description: "O projeto foi atualizado com sucesso.",
      });
    } else {
      // Create new project with a generated ID
      const newProject = {
        ...project,
        id: `project-${Date.now()}`,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        createdAt: new Date().toISOString(),
      };
      setProjects([...projects, newProject]);
      toast({
        title: "Projeto criado",
        description: "O projeto foi criado com sucesso.",
      });
    }
    setIsDialogOpen(false);
  };

  const handleEditProject = (project: Project) => {
    console.log('Editing project:', project);
    setProjectToEdit(project);
    setIsDialogOpen(true);
  };

  const handleDeleteProject = (projectId: string) => {
    console.log('Deleting project with ID:', projectId);
    const projectToDelete = projects.find(p => p.id === projectId);
    if (projectToDelete) {
      const updatedProjects = projects.filter(p => p.id !== projectId);
      setProjects(updatedProjects);
      toast({
        title: "Projeto excluído",
        description: `O projeto "${projectToDelete.title}" foi excluído com sucesso.`,
      });
    }
  };

  const handleViewProject = (projectId: string) => {
    console.log('Viewing project:', projectId);
    // This will be handled by the ProjectList component navigation
  };

  // Calculate project statistics
  const projectsInProgress = projects.filter(p => p.status === 'in_progress').length;
  const projectsCompleted = projects.filter(p => p.status === 'completed').length;
  const projectsPending = projects.filter(p => p.status === 'pending').length;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Projetos</h1>
        <Button 
          onClick={() => {
            setProjectToEdit(null);
            setIsDialogOpen(true);
          }}
        >
          <PlusCircle className="mr-2 h-4 w-4" /> Novo Projeto
        </Button>
      </div>

      <ProjectSummary 
        inProgress={projectsInProgress} 
        completed={projectsCompleted} 
        pending={projectsPending} 
      />

      <Tabs defaultValue="all" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="all">Todos</TabsTrigger>
          <TabsTrigger value="inProgress">Em Andamento</TabsTrigger>
          <TabsTrigger value="completed">Concluídos</TabsTrigger>
        </TabsList>

        <TabsContent value="all">
          <ProjectList 
            projects={projects} 
            onEdit={handleEditProject} 
            onDelete={handleDeleteProject} 
            onView={handleViewProject}
          />
        </TabsContent>

        <TabsContent value="inProgress">
          <ProjectList 
            projects={projects.filter(p => p.status === 'in_progress')} 
            onEdit={handleEditProject} 
            onDelete={handleDeleteProject} 
            onView={handleViewProject}
          />
        </TabsContent>

        <TabsContent value="completed">
          <ProjectList 
            projects={projects.filter(p => p.status === 'completed')} 
            onEdit={handleEditProject} 
            onDelete={handleDeleteProject}
            onView={handleViewProject}
          />
        </TabsContent>
      </Tabs>

      <ProjectDialog 
        isOpen={isDialogOpen} 
        onClose={() => {
          setIsDialogOpen(false);
          setProjectToEdit(null);
        }}
        onSave={handleCreateProject}
        project={projectToEdit}
      />
    </div>
  );
}
