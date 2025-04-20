
import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { supabase } from "@/integrations/supabase/client";
import { Course } from '@/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Lock, ExternalLink, ArrowLeft, BookOpen } from 'lucide-react';

export default function CourseCheckoutPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  const { data: course, isLoading, error } = useQuery({
    queryKey: ['course', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('courses')
        .select('*')
        .eq('id', id)
        .single();
      
      if (error) throw error;
      return data as Course;
    },
    enabled: !!id
  });
  
  const handleBack = () => {
    navigate('/courses');
  };
  
  const handleCheckout = () => {
    if (course?.checkout_url) {
      window.open(course.checkout_url, '_blank');
    }
  };
  
  if (isLoading) {
    return (
      <div className="container mx-auto py-8 px-4 max-w-4xl">
        <Skeleton className="h-8 w-[180px] mb-6" />
        <Skeleton className="h-[400px] w-full rounded-lg" />
      </div>
    );
  }
  
  if (error || !course) {
    return (
      <div className="container mx-auto py-8 px-4">
        <Button variant="outline" onClick={handleBack} className="mb-6">
          <ArrowLeft className="mr-2 h-4 w-4" /> Voltar para os cursos
        </Button>
        <Card>
          <CardContent className="py-10 text-center">
            <p className="text-red-500">Curso não encontrado ou indisponível.</p>
            <Button variant="outline" onClick={handleBack} className="mt-4">
              Explorar outros cursos
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }
  
  // Redirect to course content if it's free
  if (course.access_type === 'free') {
    navigate(`/courses/${id}`);
    return null;
  }
  
  return (
    <div className="container mx-auto py-8 px-4">
      <Button variant="outline" onClick={handleBack} className="mb-6">
        <ArrowLeft className="mr-2 h-4 w-4" /> Voltar para os cursos
      </Button>
      
      <div className="grid md:grid-cols-3 gap-6">
        <div className="md:col-span-2">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-2xl">{course.title}</CardTitle>
                <Badge className="bg-gray-800 text-white flex items-center gap-1">
                  <Lock size={14} /> Curso Pago
                </Badge>
              </div>
            </CardHeader>
            
            <CardContent>
              <div className="aspect-video bg-gray-200 mb-6 rounded-md overflow-hidden">
                {course.cover_image ? (
                  <img 
                    src={course.cover_image} 
                    alt={course.title} 
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <BookOpen className="h-16 w-16 text-gray-400" />
                  </div>
                )}
              </div>
              
              <div className="prose max-w-none">
                <h2>Sobre este curso</h2>
                <p>{course.description || "Um curso exclusivo com conteúdo premium."}</p>
                
                <h2 className="mt-6">O que você vai aprender</h2>
                <ul>
                  <li>Acesso a todo o conteúdo do curso</li>
                  <li>Materiais práticos e exemplos</li>
                  <li>Suporte para suas dúvidas</li>
                  <li>Certificado de conclusão</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </div>
        
        <div>
          <Card className="sticky top-6">
            <CardHeader>
              <CardTitle>Matricule-se agora</CardTitle>
              <CardDescription>
                Acesso completo ao curso
              </CardDescription>
            </CardHeader>
            
            <CardContent>
              <div className="mb-6 space-y-4">
                <div className="flex items-center gap-2">
                  <div className="h-6 w-6 rounded-full bg-green-100 flex items-center justify-center">
                    <BookOpen size={12} className="text-green-600" />
                  </div>
                  <span className="text-muted-foreground">Conteúdo exclusivo</span>
                </div>
                
                <div className="flex items-center gap-2">
                  <div className="h-6 w-6 rounded-full bg-green-100 flex items-center justify-center">
                    <BookOpen size={12} className="text-green-600" />
                  </div>
                  <span className="text-muted-foreground">Acesso vitalício</span>
                </div>
                
                <div className="flex items-center gap-2">
                  <div className="h-6 w-6 rounded-full bg-green-100 flex items-center justify-center">
                    <BookOpen size={12} className="text-green-600" />
                  </div>
                  <span className="text-muted-foreground">Suporte ao aluno</span>
                </div>
              </div>
              
              <Button 
                onClick={handleCheckout} 
                className="w-full"
                disabled={!course.checkout_url}
              >
                <ExternalLink className="mr-2 h-4 w-4" />
                Comprar Acesso
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
