
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { PlusCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { supabase } from '@/integrations/supabase/client';
import { Course } from '@/types';
import CourseCard from '@/components/admin/courses/CourseCard';
import NewCourseDialog from '@/components/admin/courses/NewCourseDialog';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';

export default function CoursesPage() {
  const [isNewCourseDialogOpen, setIsNewCourseDialogOpen] = useState(false);
  const { toast } = useToast();
  
  // Use a function to fetch courses that bypasses RLS using a SQL function
  const { data: courses = [], isLoading, error, refetch } = useQuery({
    queryKey: ['admin-courses'],
    queryFn: async () => {
      try {
        console.log('Fetching courses from Supabase...');
        
        // Using the direct from query instead of a function call since we're getting recursion errors
        const { data, error } = await supabase
          .from('courses')
          .select('*')
          .order('created_at', { ascending: false });
          
        if (error) {
          console.error('Supabase error fetching courses:', error);
          throw error;
        }
        
        console.log('Courses fetched successfully:', data);
        return data as Course[];
      } catch (err) {
        console.error('Error in courses query:', err);
        
        // Show error toast outside render cycle
        setTimeout(() => {
          toast({
            title: "Erro ao carregar cursos",
            description: "Ocorreu um erro ao carregar os cursos. Por favor, tente novamente.",
            variant: "destructive"
          });
        }, 0);
        
        // Return empty array to avoid null errors
        return [];
      }
    },
    // Avoid infinite renders by not retrying on error
    retry: false
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Cursos</h1>
        <Button onClick={() => setIsNewCourseDialogOpen(true)}>
          <PlusCircle className="h-4 w-4 mr-2" />
          Novo Curso
        </Button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i} className="h-64 animate-pulse">
              <div className="h-32 bg-gray-200 rounded-t-lg" />
              <CardContent className="p-4">
                <div className="h-4 w-3/4 bg-gray-200 rounded mb-2" />
                <div className="h-4 w-1/2 bg-gray-200 rounded" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : courses && courses.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map((course) => (
            <CourseCard key={course.id} course={course} onUpdate={refetch} />
          ))}
        </div>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Nenhum curso encontrado</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              Você ainda não criou nenhum curso. Clique no botão "Novo Curso" para começar.
            </p>
          </CardContent>
        </Card>
      )}

      <NewCourseDialog
        open={isNewCourseDialogOpen}
        onOpenChange={setIsNewCourseDialogOpen}
        onCourseCreated={refetch}
      />
    </div>
  );
}
