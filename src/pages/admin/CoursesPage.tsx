import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from "@/integrations/supabase/client";
import { Button } from '@/components/ui/button';
import { Plus, Edit, Trash2, Lock, CheckCircle2, ExternalLink, Users } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from '@/components/ui/badge';
import { Course } from '@/types';
import { AddCourseDialog } from '@/components/admin/courses/AddCourseDialog';
import { EditCourseDialog } from '@/components/admin/courses/EditCourseDialog';
import { DeleteCourseDialog } from '@/components/admin/courses/DeleteCourseDialog';
import { EnrollmentsDialog } from '@/components/admin/courses/EnrollmentsDialog';
import { useAuth } from "@/contexts/AuthContext";

export default function CoursesPage() {
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [enrollmentsDialogOpen, setEnrollmentsDialogOpen] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [retryAttempts, setRetryAttempts] = useState(0);
  const { user } = useAuth();
  const { toast } = useToast();
  
  const { data: courses, isLoading, error, refetch } = useQuery({
    queryKey: ['adminCourses', retryAttempts],
    queryFn: async () => {
      console.log("Buscando cursos na página admin com usuário:", user?.auth_id);
      try {
        const { data, error } = await supabase
          .from('courses')
          .select('*')
          .order('created_at', { ascending: false });
        
        if (error) {
          console.error("Erro ao buscar cursos no painel admin:", error);
          throw error;
        }
        
        console.log("Cursos retornados para admin:", data?.length || 0);
        return data as Course[];
      } catch (error) {
        console.error("Exceção ao buscar cursos no admin:", error);
        throw error;
      }
    },
    enabled: !!user,
    retry: false,
    staleTime: 30000
  });

  useEffect(() => {
    if (user) {
      console.log("Carregando cursos iniciais com usuário:", user.auth_id);
      refetch();
    }
  }, [user, refetch]);

  const handleManualRetry = () => {
    console.log("Tentativa manual de recarregar cursos");
    setRetryAttempts(prev => prev + 1);
  };

  const handleAddSuccess = () => {
    console.log("Curso adicionado com sucesso, recarregando lista");
    refetch();
    setAddDialogOpen(false);
  };

  const handleEditSuccess = () => {
    refetch();
    setEditDialogOpen(false);
  };

  const handleDeleteSuccess = () => {
    refetch();
    setDeleteDialogOpen(false);
  };

  const handleEnrollmentsSuccess = () => {
    setEnrollmentsDialogOpen(false);
  };

  if (error) {
    console.error("Error loading courses:", error);
  }

  const freeCourses = courses?.filter(course => course.access_type === 'free') || [];
  const lockedCourses = courses?.filter(course => course.access_type === 'locked') || [];

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
        <h1 className="text-3xl font-bold tracking-tight">Gerenciamento de Cursos</h1>
        <Button onClick={() => setAddDialogOpen(true)} size="lg" className="shadow-md">
          <Plus className="h-5 w-5 mr-2" />
          Novo Curso
        </Button>
      </div>
      
      <Card className="border rounded-lg shadow-sm">
        <CardContent className="p-6">
          <Tabs defaultValue="all" className="w-full">
            <TabsList className="mb-6 grid w-full grid-cols-3 rounded-lg bg-muted p-1">
              <TabsTrigger value="all">Todos os Cursos</TabsTrigger>
              <TabsTrigger value="free">Cursos Livres</TabsTrigger>
              <TabsTrigger value="locked">Cursos Bloqueados</TabsTrigger>
            </TabsList>
            
            <TabsContent value="all" className="mt-4">
              {isLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-[220px] w-full rounded-lg" />
                  ))}
                </div>
              ) : error ? (
                <div className="text-center p-8 bg-red-50 rounded-lg border border-red-100">
                  <p className="text-red-500 mb-2">Erro ao carregar os cursos</p>
                  <Button variant="outline" onClick={handleManualRetry}>
                    Tentar novamente
                  </Button>
                </div>
              ) : (
                <CourseGrid 
                  courses={courses || []} 
                  onEdit={(course) => {
                    setSelectedCourse(course);
                    setEditDialogOpen(true);
                  }}
                  onDelete={(course) => {
                    setSelectedCourse(course);
                    setDeleteDialogOpen(true);
                  }}
                  onManageEnrollments={(course) => {
                    setSelectedCourse(course);
                    setEnrollmentsDialogOpen(true);
                  }}
                />
              )}
            </TabsContent>
            
            <TabsContent value="free" className="mt-4">
              {isLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {[1, 2].map((i) => (
                    <Skeleton key={i} className="h-[220px] w-full rounded-lg" />
                  ))}
                </div>
              ) : error ? (
                <div className="text-center p-8 bg-red-50 rounded-lg border border-red-100">
                  <p className="text-red-500 mb-2">Erro ao carregar os cursos</p>
                  <Button variant="outline" onClick={handleManualRetry}>
                    Tentar novamente
                  </Button>
                </div>
              ) : (
                <CourseGrid 
                  courses={freeCourses} 
                  onEdit={(course) => {
                    setSelectedCourse(course);
                    setEditDialogOpen(true);
                  }}
                  onDelete={(course) => {
                    setSelectedCourse(course);
                    setDeleteDialogOpen(true);
                  }}
                  onManageEnrollments={(course) => {
                    setSelectedCourse(course);
                    setEnrollmentsDialogOpen(true);
                  }}
                />
              )}
            </TabsContent>
            
            <TabsContent value="locked" className="mt-4">
              {isLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {[1, 2].map((i) => (
                    <Skeleton key={i} className="h-[220px] w-full rounded-lg" />
                  ))}
                </div>
              ) : error ? (
                <div className="text-center p-8 bg-red-50 rounded-lg border border-red-100">
                  <p className="text-red-500 mb-2">Erro ao carregar os cursos</p>
                  <Button variant="outline" onClick={handleManualRetry}>
                    Tentar novamente
                  </Button>
                </div>
              ) : (
                <CourseGrid 
                  courses={lockedCourses} 
                  onEdit={(course) => {
                    setSelectedCourse(course);
                    setEditDialogOpen(true);
                  }}
                  onDelete={(course) => {
                    setSelectedCourse(course);
                    setDeleteDialogOpen(true);
                  }}
                  onManageEnrollments={(course) => {
                    setSelectedCourse(course);
                    setEnrollmentsDialogOpen(true);
                  }}
                />
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {addDialogOpen && (
        <AddCourseDialog 
          open={addDialogOpen} 
          onClose={() => setAddDialogOpen(false)} 
          onSuccess={handleAddSuccess}
        />
      )}
      
      {editDialogOpen && selectedCourse && (
        <EditCourseDialog
          open={editDialogOpen}
          course={selectedCourse}
          onClose={() => setEditDialogOpen(false)}
          onSuccess={handleEditSuccess}
        />
      )}
      
      {deleteDialogOpen && selectedCourse && (
        <DeleteCourseDialog
          open={deleteDialogOpen}
          course={selectedCourse}
          onClose={() => setDeleteDialogOpen(false)}
          onSuccess={handleDeleteSuccess}
        />
      )}
      
      {enrollmentsDialogOpen && selectedCourse && (
        <EnrollmentsDialog
          open={enrollmentsDialogOpen}
          course={selectedCourse}
          onClose={() => setEnrollmentsDialogOpen(false)}
          onSuccess={handleEnrollmentsSuccess}
        />
      )}
    </div>
  );
}

interface CourseGridProps {
  courses: Course[];
  onEdit: (course: Course) => void;
  onDelete: (course: Course) => void;
  onManageEnrollments: (course: Course) => void;
}

function CourseGrid({ courses, onEdit, onDelete, onManageEnrollments }: CourseGridProps) {
  if (courses.length === 0) {
    return (
      <div className="text-center py-10">
        <p className="text-muted-foreground">Nenhum curso encontrado</p>
      </div>
    );
  }
  
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {courses.map((course) => (
        <Card key={course.id} className="overflow-hidden flex flex-col">
          <div className="h-[140px] bg-gray-100 relative">
            {course.cover_image ? (
              <img 
                src={course.cover_image} 
                alt={course.title} 
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gray-200">
                <span className="text-gray-400">Sem imagem</span>
              </div>
            )}
            {course.access_type === 'locked' ? (
              <div className="absolute top-2 right-2">
                <Badge variant="secondary" className="flex items-center gap-1 bg-gray-800 text-white">
                  <Lock size={14} /> Bloqueado
                </Badge>
              </div>
            ) : (
              <div className="absolute top-2 right-2">
                <Badge variant="secondary" className="flex items-center gap-1 bg-green-600 text-white">
                  <CheckCircle2 size={14} /> Livre
                </Badge>
              </div>
            )}
          </div>
          <div className="p-4 flex-1 flex flex-col">
            <h3 className="font-semibold text-lg mb-2">{course.title}</h3>
            {course.description && (
              <p className="text-muted-foreground text-sm line-clamp-3 mb-4">
                {course.description}
              </p>
            )}
            <div className="mt-auto">
              <div className="flex flex-col gap-2">
                <div className="flex justify-between items-center">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    asChild
                    className="w-full"
                  >
                    <a href={`/admin/courses/${course.id}`}>
                      Gerenciar Conteúdo
                    </a>
                  </Button>
                </div>
                <div className="flex justify-between gap-2">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => onManageEnrollments(course)}
                    className="flex-1"
                  >
                    <Users className="h-4 w-4" />
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => onEdit(course)}
                    className="flex-1"
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  {course.access_type === 'locked' && course.checkout_url && (
                    <Button 
                      variant="outline" 
                      size="sm" 
                      asChild
                      className="flex-1"
                    >
                      <a href={course.checkout_url} target="_blank" rel="noopener noreferrer">
                        <ExternalLink className="h-4 w-4" />
                      </a>
                    </Button>
                  )}
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => onDelete(course)}
                    className="flex-1"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}
