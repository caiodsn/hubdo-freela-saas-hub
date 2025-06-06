
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Search, Filter } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { extendedSupabase as supabase } from '@/integrations/supabase/extended-client';
import { useAuth } from '@/contexts/AuthContext';
import MainLayout from '@/components/layout/MainLayout';
import type { Course } from '@/types/courses';

export default function CoursesStorePage() {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'free' | 'paid'>('all');

  const { data: courses, isLoading } = useQuery({
    queryKey: ['courses-store', searchTerm, filterType],
    queryFn: async () => {
      let query = supabase
        .from('courses')
        .select('*')
        .in('access_type', ['free', 'paid']);

      if (searchTerm) {
        query = query.ilike('title', `%${searchTerm}%`);
      }

      if (filterType !== 'all') {
        query = query.eq('access_type', filterType);
      }

      const { data, error } = await query.order('created_at', { ascending: false });

      if (error) throw error;
      return data as Course[];
    }
  });

  const { data: enrollments } = useQuery({
    queryKey: ['user-enrollments', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      
      const { data, error } = await supabase
        .from('course_enrollments')
        .select('course_id')
        .eq('user_id', user.id);

      if (error) throw error;
      return data.map(e => e.course_id);
    },
    enabled: !!user?.id
  });

  const handleEnroll = async (courseId: string) => {
    if (!user?.id) return;

    try {
      const { error } = await supabase
        .from('course_enrollments')
        .insert([
          {
            course_id: courseId,
            user_id: user.id
          }
        ]);

      if (error) throw error;
      
      // Refetch enrollments
      window.location.reload();
    } catch (error) {
      console.error('Error enrolling in course:', error);
    }
  };

  const isEnrolled = (courseId: string) => {
    return enrollments?.includes(courseId) || false;
  };

  return (
    <MainLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Loja de Cursos</h1>
          <p className="text-muted-foreground">
            Descubra e se inscreva em cursos incríveis
          </p>
        </div>

        <div className="flex items-center gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              placeholder="Buscar cursos..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={filterType} onValueChange={(value: 'all' | 'free' | 'paid') => setFilterType(value)}>
            <SelectTrigger className="w-[180px]">
              <Filter className="h-4 w-4 mr-2" />
              <SelectValue placeholder="Filtrar por tipo" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>
              <SelectItem value="free">Gratuitos</SelectItem>
              <SelectItem value="paid">Pagos</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <Card key={i} className="animate-pulse">
                <div className="h-48 bg-gray-200 rounded-t-lg" />
                <CardContent className="p-4">
                  <div className="h-4 bg-gray-200 rounded mb-2" />
                  <div className="h-3 bg-gray-200 rounded w-2/3" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : courses && courses.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map((course) => (
              <Card key={course.id} className="overflow-hidden">
                {course.cover_image && (
                  <div className="h-48 overflow-hidden">
                    <img
                      src={course.cover_image}
                      alt={course.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <CardTitle className="text-lg">{course.title}</CardTitle>
                    <Badge
                      variant={course.access_type === 'free' ? 'secondary' : 'default'}
                    >
                      {course.access_type === 'free' ? 'Gratuito' : 'Pago'}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground line-clamp-3">
                    {course.description}
                  </p>
                </CardContent>
                <CardFooter>
                  {isEnrolled(course.id) ? (
                    <Button variant="outline" className="w-full" disabled>
                      Já Inscrito
                    </Button>
                  ) : course.access_type === 'free' ? (
                    <Button
                      className="w-full"
                      onClick={() => handleEnroll(course.id)}
                    >
                      Inscrever-se Gratuitamente
                    </Button>
                  ) : course.checkout_url ? (
                    <Button
                      className="w-full"
                      onClick={() => window.open(course.checkout_url!, '_blank')}
                    >
                      Comprar Curso
                    </Button>
                  ) : (
                    <Button variant="outline" className="w-full" disabled>
                      Indisponível
                    </Button>
                  )}
                </CardFooter>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="text-center py-12">
              <p className="text-muted-foreground">
                Nenhum curso encontrado com os filtros aplicados.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </MainLayout>
  );
}
