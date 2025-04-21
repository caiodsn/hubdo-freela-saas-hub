
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { PlusCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { supabase } from '@/integrations/supabase/client';
import { Course } from '@/types';
import CourseCard from '@/components/admin/courses/CourseCard';
import NewCourseDialog from '@/components/admin/courses/NewCourseDialog';

export default function CoursesPage() {
  const [isNewCourseDialogOpen, setIsNewCourseDialogOpen] = useState(false);

  const { data: courses = [], isLoading, refetch } = useQuery({
    queryKey: ['admin-courses'],
    queryFn: async () => {
      try {
        // Add a small delay to ensure the query executes properly
        await new Promise(resolve => setTimeout(resolve, 100));
        
        // Enable detailed logging for troubleshooting
        console.log('Fetching courses...');
        
        const { data, error } = await supabase
          .from('courses')
          .select('*')
          .order('created_at', { ascending: false });

        if (error) {
          console.error('Error fetching courses:', error);
          throw error;
        }
        
        console.log('Fetched courses:', data);
        return data as Course[];
      } catch (error) {
        console.error('Exception while fetching courses:', error);
        throw error;
      }
    },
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
