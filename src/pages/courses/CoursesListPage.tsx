
import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { supabase } from "@/integrations/supabase/client";
import { Course } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Lock, CheckCircle2, Search, BookOpen } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

export default function CoursesListPage() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const { user } = useAuth();
  
  const { data: courses, isLoading, error, refetch } = useQuery({
    queryKey: ['userCourses'],
    queryFn: async () => {
      console.log("Buscando cursos disponíveis para usuário:", user?.auth_id);
      
      try {
        // Usar uma consulta simples para evitar problemas com RLS
        const { data, error } = await supabase
          .from('courses')
          .select('*')
          .order('created_at', { ascending: false });
        
        if (error) {
          console.error("Erro ao buscar cursos disponíveis:", error);
          throw error;
        }
        
        console.log("Cursos retornados:", data?.length || 0, "cursos");
        return data as Course[];
      } catch (err) {
        console.error("Exceção ao buscar cursos:", err);
        throw err;
      }
    },
    enabled: true // Executar a consulta imediatamente, mesmo sem usuário
  });
  
  // Recarregar os cursos quando o usuário mudar
  useEffect(() => {
    console.log("Usuário atual:", user?.auth_id);
    refetch();
  }, [user, refetch]);
  
  // Adicionar efeito para tentar recarregar os cursos se a primeira busca falhar
  useEffect(() => {
    if (error) {
      console.log("Erro detectado, tentando recarregar após 1 segundo");
      const timer = setTimeout(() => {
        refetch();
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [error, refetch]);
  
  const filteredCourses = courses?.filter(course => 
    course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (course.description?.toLowerCase().includes(searchQuery.toLowerCase()))
  ) || [];
  
  const handleCourseClick = (course: Course) => {
    if (course.access_type === 'free') {
      navigate(`/courses/${course.id}`);
    } else {
      navigate(`/courses/${course.id}/checkout`);
    }
  };
  
  return (
    <div className="container mx-auto py-8 px-4">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
        <h1 className="text-3xl font-bold">Cursos Disponíveis</h1>
        
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <Input 
            placeholder="Pesquisar cursos..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 w-full md:w-[300px]"
          />
        </div>
      </div>
      
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array(6).fill(null).map((_, index) => (
            <Skeleton key={index} className="h-[280px] w-full rounded-lg" />
          ))}
        </div>
      ) : error ? (
        <Card>
          <CardContent className="py-10 text-center">
            <p className="text-red-500 mb-3">Erro ao carregar os cursos. Por favor, tente novamente mais tarde.</p>
            <Button variant="outline" onClick={() => refetch()}>
              Tentar novamente
            </Button>
          </CardContent>
        </Card>
      ) : filteredCourses.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center">
            <BookOpen className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-lg font-medium mb-2">Nenhum curso encontrado</h3>
            {searchQuery ? (
              <p className="text-muted-foreground">
                Não encontramos cursos para "{searchQuery}". Tente outra pesquisa.
              </p>
            ) : (
              <p className="text-muted-foreground">
                Não há cursos disponíveis no momento.
              </p>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCourses.map((course) => (
            <Card 
              key={course.id} 
              className="overflow-hidden flex flex-col h-full hover:shadow-md transition-shadow cursor-pointer"
              onClick={() => handleCourseClick(course)}
            >
              <div className="h-[180px] bg-gray-100 relative">
                {course.cover_image ? (
                  <img 
                    src={course.cover_image} 
                    alt={course.title} 
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gray-200">
                    <BookOpen className="h-12 w-12 text-gray-400" />
                  </div>
                )}
                <div className="absolute top-2 right-2">
                  {course.access_type === 'locked' ? (
                    <Badge className="bg-gray-800 text-white flex items-center gap-1">
                      <Lock size={14} /> Restrito
                    </Badge>
                  ) : (
                    <Badge className="bg-green-600 text-white flex items-center gap-1">
                      <CheckCircle2 size={14} /> Livre
                    </Badge>
                  )}
                </div>
              </div>
              
              <CardContent className="flex-1 flex flex-col p-5">
                <h3 className="font-bold text-xl mb-2">{course.title}</h3>
                {course.description && (
                  <p className="text-muted-foreground mb-4 line-clamp-3">
                    {course.description}
                  </p>
                )}
                
                <div className="mt-auto">
                  <Button 
                    className="w-full" 
                    variant={course.access_type === 'free' ? "default" : "outline"}
                  >
                    {course.access_type === 'free' ? 'Acessar Curso' : 'Saiba Mais'}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
