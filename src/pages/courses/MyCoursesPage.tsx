
import { useQuery } from '@tanstack/react-query';
import { BookOpen, Clock, CheckCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { extendedSupabase as supabase } from '@/integrations/supabase/extended-client';
import { useAuth } from '@/contexts/AuthContext';
import MainLayout from '@/components/layout/MainLayout';
import type { Course } from '@/types/courses';

interface EnrolledCourse extends Course {
  enrolled_at: string;
  progress?: number;
}

export default function MyCoursesPage() {
  const { user } = useAuth();

  const { data: enrolledCourses, isLoading } = useQuery({
    queryKey: ['my-courses', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      
      const { data, error } = await supabase
        .from('course_enrollments')
        .select(`
          enrolled_at,
          courses (*)
        `)
        .eq('user_id', user.id)
        .order('enrolled_at', { ascending: false });

      if (error) throw error;
      
      return data.map(enrollment => ({
        ...enrollment.courses,
        enrolled_at: enrollment.enrolled_at,
        progress: 0 // TODO: Calculate actual progress
      })) as EnrolledCourse[];
    },
    enabled: !!user?.id
  });

  const getContinueUrl = (courseId: string) => {
    return `/courses/${courseId}/learn`;
  };

  return (
    <MainLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Meus Cursos</h1>
          <p className="text-muted-foreground">
            Continue aprendendo com seus cursos inscritos
          </p>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(3)].map((_, i) => (
              <Card key={i} className="animate-pulse">
                <div className="h-48 bg-gray-200 rounded-t-lg" />
                <CardContent className="p-4">
                  <div className="h-4 bg-gray-200 rounded mb-2" />
                  <div className="h-3 bg-gray-200 rounded w-2/3" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : enrolledCourses && enrolledCourses.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {enrolledCourses.map((course) => (
              <Card key={course.id} className="overflow-hidden">
                {course.cover_image && (
                  <div className="h-48 overflow-hidden relative">
                    <img
                      src={course.cover_image}
                      alt={course.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-2 right-2">
                      <Badge
                        variant={course.access_type === 'free' ? 'secondary' : 'default'}
                      >
                        {course.access_type === 'free' ? 'Gratuito' : 'Pago'}
                      </Badge>
                    </div>
                  </div>
                )}
                <CardHeader>
                  <CardTitle className="text-lg">{course.title}</CardTitle>
                  <div className="flex items-center text-sm text-muted-foreground">
                    <Clock className="h-4 w-4 mr-1" />
                    Inscrito em {new Date(course.enrolled_at).toLocaleDateString('pt-BR')}
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {course.description}
                  </p>
                  
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span>Progresso</span>
                      <span>{course.progress}%</span>
                    </div>
                    <Progress value={course.progress} className="h-2" />
                  </div>

                  <div className="flex items-center gap-2">
                    <Button 
                      className="flex-1"
                      onClick={() => window.location.href = getContinueUrl(course.id)}
                    >
                      {course.progress === 0 ? (
                        <>
                          <BookOpen className="h-4 w-4 mr-2" />
                          Começar
                        </>
                      ) : course.progress === 100 ? (
                        <>
                          <CheckCircle className="h-4 w-4 mr-2" />
                          Concluído
                        </>
                      ) : (
                        <>
                          <BookOpen className="h-4 w-4 mr-2" />
                          Continuar
                        </>
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="text-center py-12">
              <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">Nenhum curso encontrado</h3>
              <p className="text-muted-foreground mb-4">
                Você ainda não se inscreveu em nenhum curso. Explore nossa loja para encontrar cursos interessantes!
              </p>
              <Button onClick={() => window.location.href = '/courses/store'}>
                Explorar Cursos
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </MainLayout>
  );
}
