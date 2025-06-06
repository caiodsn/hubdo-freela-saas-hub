
import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Plus, Settings, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { extendedSupabase as supabase } from '@/integrations/supabase/extended-client';
import { useAuth } from '@/contexts/AuthContext';
import MainLayout from '@/components/layout/MainLayout';
import ModuleList from '@/components/admin/courses/content/ModuleList';
import EditCourseDialog from '@/components/admin/courses/EditCourseDialog';
import EnrollmentsDialog from '@/components/admin/courses/EnrollmentsDialog';
import type { Course } from '@/types/courses';

export default function CourseDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showEnrollmentsDialog, setShowEnrollmentsDialog] = useState(false);

  const { data: course, isLoading, refetch } = useQuery({
    queryKey: ['course', id],
    queryFn: async () => {
      if (!id || !user?.id) return null;
      
      const { data, error } = await supabase
        .from('courses')
        .select('*')
        .eq('id', id)
        .eq('user_id', user.id)
        .single();

      if (error) throw error;
      return data as Course;
    },
    enabled: !!id && !!user?.id
  });

  const { data: enrollmentCount } = useQuery({
    queryKey: ['course-enrollments-count', id],
    queryFn: async () => {
      if (!id) return 0;
      
      const { count, error } = await supabase
        .from('course_enrollments')
        .select('*', { count: 'exact', head: true })
        .eq('course_id', id);

      if (error) throw error;
      return count || 0;
    },
    enabled: !!id
  });

  if (isLoading) {
    return (
      <MainLayout>
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 rounded w-1/3" />
          <div className="h-64 bg-gray-200 rounded" />
        </div>
      </MainLayout>
    );
  }

  if (!course) {
    return (
      <MainLayout>
        <div className="text-center py-12">
          <h2 className="text-2xl font-bold mb-4">Curso não encontrado</h2>
          <Button onClick={() => navigate('/admin/courses')}>
            Voltar para Cursos
          </Button>
        </div>
      </MainLayout>
    );
  }

  const getAccessTypeBadge = (accessType: string) => {
    switch (accessType) {
      case 'free':
        return <Badge variant="secondary">Gratuito</Badge>;
      case 'paid':
        return <Badge variant="default">Pago</Badge>;
      case 'locked':
        return <Badge variant="destructive">Bloqueado</Badge>;
      default:
        return <Badge variant="outline">{accessType}</Badge>;
    }
  };

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/admin/courses')}
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Voltar
          </Button>
          <div className="flex-1">
            <h1 className="text-3xl font-bold tracking-tight">{course.title}</h1>
            <p className="text-muted-foreground">{course.description}</p>
          </div>
          <div className="flex items-center gap-2">
            {getAccessTypeBadge(course.access_type)}
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowEnrollmentsDialog(true)}
            >
              <Users className="h-4 w-4 mr-2" />
              {enrollmentCount} Alunos
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowEditDialog(true)}
            >
              <Settings className="h-4 w-4 mr-2" />
              Configurações
            </Button>
          </div>
        </div>

        {course.cover_image && (
          <div className="aspect-video rounded-lg overflow-hidden">
            <img
              src={course.cover_image}
              alt={course.title}
              className="w-full h-full object-cover"
            />
          </div>
        )}

        <Tabs defaultValue="content" className="space-y-6">
          <TabsList>
            <TabsTrigger value="content">Conteúdo</TabsTrigger>
            <TabsTrigger value="analytics">Análises</TabsTrigger>
          </TabsList>

          <TabsContent value="content" className="space-y-6">
            <ModuleList courseId={course.id} onUpdate={refetch} />
          </TabsContent>

          <TabsContent value="analytics" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Estatísticas do Curso</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold">{enrollmentCount}</div>
                    <div className="text-sm text-muted-foreground">Alunos Matriculados</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold">0</div>
                    <div className="text-sm text-muted-foreground">Taxa de Conclusão</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold">0</div>
                    <div className="text-sm text-muted-foreground">Avaliação Média</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <EditCourseDialog
          course={course}
          open={showEditDialog}
          onOpenChange={setShowEditDialog}
          onSuccess={refetch}
        />

        <EnrollmentsDialog
          courseId={course.id}
          open={showEnrollmentsDialog}
          onOpenChange={setShowEnrollmentsDialog}
        />
      </div>
    </MainLayout>
  );
}
