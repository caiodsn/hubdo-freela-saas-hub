
import { useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, PlusCircle } from 'lucide-react';
import { extendedSupabase as supabase } from '@/integrations/supabase/extended-client';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Course, CourseModule } from '@/types';
import { AddModuleDialog } from '@/components/admin/courses/content/AddModuleDialog';
import ModuleList from '@/components/admin/courses/content/ModuleList';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';

export default function CourseDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();
  const [isAddModuleOpen, setIsAddModuleOpen] = useState(false);
  
  const fetchCourse = useCallback(async () => {
    try {
      if (!id) throw new Error("Course ID is required");
      
      const { data, error } = await supabase
        .from('courses')
        .select('*')
        .eq('id', id)
        .single();
        
      if (error) throw error;
      return data as Course;
    } catch (err: any) {
      console.error('Error fetching course:', err);
      toast({
        title: "Erro ao carregar curso",
        description: "Ocorreu um erro ao carregar os dados do curso.",
        variant: "destructive"
      });
      return null;
    }
  }, [id, toast]);
  
  const fetchModules = useCallback(async () => {
    try {
      if (!id) throw new Error("Course ID is required");
      
      const { data, error } = await supabase
        .from('course_modules')
        .select('*')
        .eq('course_id', id)
        .order('position', { ascending: true });
        
      if (error) throw error;
      return data as CourseModule[];
    } catch (err: any) {
      console.error('Error fetching modules:', err);
      toast({
        title: "Erro ao carregar módulos",
        description: "Ocorreu um erro ao carregar os módulos do curso.",
        variant: "destructive"
      });
      return [];
    }
  }, [id, toast]);

  const { data: course, isLoading: isLoadingCourse } = useQuery({
    queryKey: ['admin-course', id],
    queryFn: fetchCourse,
    enabled: !!id && !!user,
  });
  
  const { 
    data: modules = [], 
    isLoading: isLoadingModules, 
    refetch: refetchModules 
  } = useQuery({
    queryKey: ['admin-course-modules', id],
    queryFn: fetchModules,
    enabled: !!id && !!user,
  });

  const getAccessTypeBadge = (type: Course['access_type']) => {
    switch (type) {
      case 'free':
        return <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">Gratuito</Badge>;
      case 'paid':
        return <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">Pago</Badge>;
      case 'locked':
        return <Badge variant="outline" className="bg-gray-50 text-gray-700 border-gray-200">Restrito</Badge>;
      default:
        return null;
    }
  };

  if (isLoadingCourse) {
    return (
      <div className="space-y-6">
        <div className="flex items-center space-x-4">
          <Button variant="outline" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Voltar
          </Button>
          <Skeleton className="h-8 w-60" />
        </div>
        <Card>
          <CardHeader>
            <Skeleton className="h-8 w-full max-w-md" />
          </CardHeader>
          <CardContent className="space-y-4">
            <Skeleton className="h-6 w-full max-w-sm" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="space-y-6">
        <Button variant="outline" size="sm" onClick={() => navigate('/admin/courses')}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Voltar para Cursos
        </Button>
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">Curso não encontrado</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const handleModuleAdded = () => {
    refetchModules();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Button variant="outline" size="sm" onClick={() => navigate('/admin/courses')}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Voltar para Cursos
        </Button>
      </div>
      
      {course && (
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
              {course.title}
              {getAccessTypeBadge(course.access_type)}
            </h1>
            {course.description && (
              <p className="text-muted-foreground">{course.description}</p>
            )}
          </div>
          <Button onClick={() => setIsAddModuleOpen(true)}>
            <PlusCircle className="h-4 w-4 mr-2" />
            Novo Módulo
          </Button>
        </div>
      )}
      
      {isLoadingModules ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader>
                <Skeleton className="h-8 w-1/3" />
              </CardHeader>
              <CardContent className="space-y-4">
                {Array.from({ length: 2 }).map((_, j) => (
                  <Skeleton key={j} className="h-12 w-full" />
                ))}
              </CardContent>
            </Card>
          ))}
        </div>
      ) : modules.length > 0 ? (
        <ModuleList modules={modules} courseId={id!} onModulesChange={refetchModules} />
      ) : (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">Este curso ainda não possui módulos</p>
            <Button 
              variant="outline"
              className="mt-4"
              onClick={() => setIsAddModuleOpen(true)}
            >
              <PlusCircle className="h-4 w-4 mr-2" />
              Adicionar Primeiro Módulo
            </Button>
          </CardContent>
        </Card>
      )}
      
      {id && (
        <AddModuleDialog 
          open={isAddModuleOpen} 
          onOpenChange={setIsAddModuleOpen}
          courseId={id}
          onModuleAdded={handleModuleAdded}
          position={modules.length}
        />
      )}
    </div>
  );
}
