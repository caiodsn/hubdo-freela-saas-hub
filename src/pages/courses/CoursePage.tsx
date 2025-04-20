
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from "@/integrations/supabase/client";
import { Course, CourseModule, CourseLesson, LessonProgress } from '@/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Menu, ChevronLeft, CheckCircle2, Video, FileText, File, Lock, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';

export default function CoursePage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [currentLessonId, setCurrentLessonId] = useState<string | null>(null);
  
  // Fetch course details
  const { data: course, isLoading: courseLoading } = useQuery({
    queryKey: ['userCourse', id],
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
  
  // Fetch course modules
  const { data: modules, isLoading: modulesLoading } = useQuery({
    queryKey: ['userCourseModules', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('course_modules')
        .select('*')
        .eq('course_id', id)
        .order('position', { ascending: true });
      
      if (error) throw error;
      return data as CourseModule[];
    },
    enabled: !!id
  });
  
  // Fetch all lessons
  const { data: lessons, isLoading: lessonsLoading } = useQuery({
    queryKey: ['userCourseLessons', id],
    queryFn: async () => {
      if (!modules || modules.length === 0) return [];
      
      const moduleIds = modules.map(m => m.id);
      const { data, error } = await supabase
        .from('course_lessons')
        .select('*')
        .in('module_id', moduleIds)
        .order('position', { ascending: true });
      
      if (error) throw error;
      return data as CourseLesson[];
    },
    enabled: !!modules && modules.length > 0
  });
  
  // Fetch user's progress
  const { data: progress } = useQuery({
    queryKey: ['userProgress', id],
    queryFn: async () => {
      if (!lessons || lessons.length === 0 || !user) return [];
      
      const lessonIds = lessons.map(l => l.id);
      const { data, error } = await supabase
        .from('lesson_progress')
        .select('*')
        .in('lesson_id', lessonIds)
        .eq('user_id', user.id);
      
      if (error) throw error;
      return data as LessonProgress[];
    },
    enabled: !!lessons && lessons.length > 0 && !!user
  });
  
  // Update lesson progress mutation
  const updateProgressMutation = useMutation({
    mutationFn: async ({ lessonId, completed }: { lessonId: string; completed: boolean }) => {
      if (!user) throw new Error("Usuário não autenticado");
      
      // Check if progress record exists
      const { data: existingProgress } = await supabase
        .from('lesson_progress')
        .select('*')
        .eq('lesson_id', lessonId)
        .eq('user_id', user.id)
        .maybeSingle();
      
      if (existingProgress) {
        // Update existing progress
        const { error } = await supabase
          .from('lesson_progress')
          .update({ completed })
          .eq('id', existingProgress.id);
        
        if (error) throw error;
      } else {
        // Create new progress record
        const { error } = await supabase
          .from('lesson_progress')
          .insert({
            lesson_id: lessonId,
            user_id: user.id,
            completed
          });
        
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userProgress', id] });
    },
    onError: (error: any) => {
      toast({
        title: "Erro",
        description: "Não foi possível atualizar o progresso",
        variant: "destructive",
      });
      console.error("Error updating progress:", error);
    }
  });
  
  // Select initial lesson when data is loaded
  useEffect(() => {
    if (lessons && lessons.length > 0 && !currentLessonId) {
      setCurrentLessonId(lessons[0].id || null);
    }
  }, [lessons, currentLessonId]);
  
  // Get current lesson
  const currentLesson = lessons?.find(lesson => lesson.id === currentLessonId);
  
  // Get lessons for a specific module
  const getLessonsForModule = (moduleId: string) => {
    if (!lessons) return [];
    return lessons.filter(lesson => lesson.module_id === moduleId).sort((a, b) => a.position - b.position);
  };
  
  // Check if a lesson is completed
  const isLessonCompleted = (lessonId: string): boolean => {
    if (!progress) return false;
    const lessonProgress = progress.find(p => p.lesson_id === lessonId);
    return lessonProgress?.completed || false;
  };
  
  // Handle lesson completion toggle
  const toggleLessonCompletion = (lessonId: string, completed: boolean) => {
    updateProgressMutation.mutate({ lessonId, completed });
  };
  
  // Calculate course progress percentage
  const calculateProgress = (): number => {
    if (!lessons || !progress) return 0;
    
    const completedLessons = progress.filter(p => p.completed).length;
    return lessons.length > 0 ? Math.round((completedLessons / lessons.length) * 100) : 0;
  };
  
  const renderLessonContent = () => {
    if (!currentLesson) return null;
    
    switch (currentLesson.content_type) {
      case 'video':
        if (!currentLesson.video_url) {
          return (
            <div className="flex items-center justify-center h-full">
              <p className="text-muted-foreground">Vídeo não disponível</p>
            </div>
          );
        }
        
        // Handle different video formats
        let videoEmbed;
        if (currentLesson.video_url.includes('youtube.com') || currentLesson.video_url.includes('youtu.be')) {
          // Convert YouTube URL to embed format
          let embedUrl = currentLesson.video_url;
          if (currentLesson.video_url.includes('watch?v=')) {
            const videoId = new URLSearchParams(new URL(currentLesson.video_url).search).get('v');
            embedUrl = `https://www.youtube.com/embed/${videoId}`;
          } else if (currentLesson.video_url.includes('youtu.be/')) {
            const videoId = new URL(currentLesson.video_url).pathname.substring(1);
            embedUrl = `https://www.youtube.com/embed/${videoId}`;
          }
          
          videoEmbed = (
            <div className="aspect-video w-full">
              <iframe
                src={embedUrl}
                className="w-full h-full"
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          );
        } else if (currentLesson.video_url.includes('vimeo.com')) {
          // Extract Vimeo ID
          const vimeoId = currentLesson.video_url.split('/').pop();
          videoEmbed = (
            <div className="aspect-video w-full">
              <iframe
                src={`https://player.vimeo.com/video/${vimeoId}`}
                className="w-full h-full"
                frameBorder="0"
                allow="autoplay; fullscreen"
                allowFullScreen
              />
            </div>
          );
        } else {
          // Fallback to standard video tag
          videoEmbed = (
            <div className="aspect-video w-full">
              <video
                src={currentLesson.video_url}
                controls
                className="w-full h-full"
              />
            </div>
          );
        }
        
        return (
          <div className="space-y-6">
            {videoEmbed}
            
            <div className="p-4">
              <h2 className="text-2xl font-bold">{currentLesson.title}</h2>
              {currentLesson.content && (
                <div 
                  className="prose mt-4 max-w-none"
                  dangerouslySetInnerHTML={{ __html: currentLesson.content }}
                />
              )}
            </div>
          </div>
        );
      
      case 'pdf':
        if (!currentLesson.pdf_url) {
          return (
            <div className="flex items-center justify-center h-full">
              <p className="text-muted-foreground">PDF não disponível</p>
            </div>
          );
        }
        
        return (
          <div className="space-y-6">
            <div className="aspect-[4/3] w-full">
              <iframe
                src={currentLesson.pdf_url}
                className="w-full h-full"
                frameBorder="0"
              />
            </div>
            
            <div className="p-4">
              <h2 className="text-2xl font-bold">{currentLesson.title}</h2>
              {currentLesson.content && (
                <div 
                  className="prose mt-4 max-w-none"
                  dangerouslySetInnerHTML={{ __html: currentLesson.content }}
                />
              )}
            </div>
          </div>
        );
      
      case 'text':
        return (
          <div className="p-6">
            <h2 className="text-2xl font-bold">{currentLesson.title}</h2>
            {currentLesson.content ? (
              <div 
                className="prose mt-6 max-w-none"
                dangerouslySetInnerHTML={{ __html: currentLesson.content }}
              />
            ) : (
              <p className="text-muted-foreground mt-4">Conteúdo não disponível</p>
            )}
          </div>
        );
      
      default:
        return (
          <div className="flex items-center justify-center h-full">
            <p className="text-muted-foreground">Formato de conteúdo não suportado</p>
          </div>
        );
    }
  };
  
  // Loading state
  const isLoading = courseLoading || modulesLoading || lessonsLoading;
  
  if (isLoading) {
    return (
      <div className="flex h-screen">
        <Skeleton className="h-full w-[300px]" />
        <div className="flex-1 p-6">
          <Skeleton className="h-[300px] w-full mb-6" />
          <Skeleton className="h-8 w-[300px] mb-4" />
          <Skeleton className="h-4 w-full mb-2" />
          <Skeleton className="h-4 w-full mb-2" />
          <Skeleton className="h-4 w-2/3" />
        </div>
      </div>
    );
  }
  
  // Error handling - redirect to courses
  if (!course || !modules || !lessons) {
    navigate('/courses');
    return null;
  }
  
  return (
    <div className="flex h-screen">
      {/* Sidebar */}
      <aside 
        className={cn(
          "bg-muted border-r transition-all duration-300 flex flex-col",
          sidebarOpen ? "w-[300px]" : "w-0 md:w-[70px]"
        )}
      >
        <div className="p-4 border-b flex justify-between items-center">
          <h2 className={cn("font-medium truncate", sidebarOpen ? "block" : "hidden md:block")}>
            Conteúdo do Curso
          </h2>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="h-8 w-8 p-0"
          >
            <Menu className="h-4 w-4" />
          </Button>
        </div>
        
        <div className={cn("flex-1 overflow-y-auto", !sidebarOpen && "hidden md:block")}>
          <div className="p-4">
            <div className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">Seu progresso</span>
                <span className="text-sm font-medium">{calculateProgress()}%</span>
              </div>
              <div className="h-2 bg-muted-foreground/20 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-primary rounded-full"
                  style={{ width: `${calculateProgress()}%` }}
                />
              </div>
            </div>
            
            <Button 
              variant="outline" 
              className="w-full mb-4"
              onClick={() => navigate('/courses')}
            >
              <ChevronLeft className="mr-2 h-4 w-4" />
              Voltar para Cursos
            </Button>
          </div>
          
          <div className="px-3 pb-4">
            {modules.map((module) => {
              const moduleLessons = getLessonsForModule(module.id || '');
              const completedLessons = moduleLessons.filter(lesson => 
                isLessonCompleted(lesson.id || '')
              ).length;
              
              return (
                <div key={module.id} className="mb-4">
                  <div className="px-3 py-2 font-medium">
                    <div className="flex flex-col">
                      <span>{module.title}</span>
                      {moduleLessons.length > 0 && (
                        <span className="text-xs text-muted-foreground">
                          {completedLessons}/{moduleLessons.length} aulas concluídas
                        </span>
                      )}
                    </div>
                  </div>
                  
                  <ul className="space-y-1 pl-2">
                    {moduleLessons.map((lesson) => (
                      <li key={lesson.id}>
                        <button
                          className={cn(
                            "w-full flex items-start px-3 py-2 rounded-md text-left text-sm",
                            currentLessonId === lesson.id 
                              ? "bg-primary/10 text-primary" 
                              : "hover:bg-muted-foreground/10"
                          )}
                          onClick={() => setCurrentLessonId(lesson.id || null)}
                        >
                          <div className="mr-2 mt-0.5">
                            {isLessonCompleted(lesson.id || '') ? (
                              <CheckCircle2 className="h-4 w-4 text-green-500" />
                            ) : lesson.content_type === 'video' ? (
                              <Video className="h-4 w-4" />
                            ) : lesson.content_type === 'pdf' ? (
                              <File className="h-4 w-4" />
                            ) : (
                              <FileText className="h-4 w-4" />
                            )}
                          </div>
                          <span className="flex-1 line-clamp-2">{lesson.title}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      </aside>
      
      {/* Main content */}
      <div className="flex-1 flex flex-col max-h-screen overflow-y-auto">
        {/* Course header */}
        <header className="p-4 bg-background border-b sticky top-0 z-10">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              {!sidebarOpen && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSidebarOpen(true)}
                  className="h-8 w-8 p-0 mr-2 md:hidden"
                >
                  <Menu className="h-4 w-4" />
                </Button>
              )}
              <h1 className="text-xl font-bold truncate">{course.title}</h1>
              <Badge className={cn(
                "ml-2", 
                course.access_type === 'free' 
                  ? "bg-green-600 text-white" 
                  : "bg-gray-800 text-white"
              )}>
                {course.access_type === 'free' ? (
                  <><CheckCircle2 size={12} className="mr-1" /> Livre</>
                ) : (
                  <><Lock size={12} className="mr-1" /> Pago</>
                )}
              </Badge>
            </div>
            
            <div className="flex items-center gap-2">
              {currentLesson && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => toggleLessonCompletion(
                    currentLesson.id || '', 
                    !isLessonCompleted(currentLesson.id || '')
                  )}
                >
                  {isLessonCompleted(currentLesson.id || '') 
                    ? 'Marcar como não concluída' 
                    : 'Marcar como concluída'}
                </Button>
              )}
              
              {/* Next/Previous Lesson Navigation */}
              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 p-0"
                  onClick={() => {
                    if (!currentLesson || !lessons) return;
                    
                    const currentIndex = lessons.findIndex(l => l.id === currentLessonId);
                    if (currentIndex > 0) {
                      setCurrentLessonId(lessons[currentIndex - 1].id || null);
                    }
                  }}
                  disabled={!currentLesson || lessons?.findIndex(l => l.id === currentLessonId) === 0}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 p-0"
                  onClick={() => {
                    if (!currentLesson || !lessons) return;
                    
                    const currentIndex = lessons.findIndex(l => l.id === currentLessonId);
                    if (currentIndex < lessons.length - 1) {
                      setCurrentLessonId(lessons[currentIndex + 1].id || null);
                    }
                  }}
                  disabled={!currentLesson || lessons?.findIndex(l => l.id === currentLessonId) === (lessons?.length || 0) - 1}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </header>
        
        {/* Course content */}
        <main className="flex-1 bg-muted">
          {currentLesson ? (
            <div className="bg-background h-full">
              {renderLessonContent()}
            </div>
          ) : (
            <div className="h-full flex items-center justify-center">
              <Card className="w-full max-w-md">
                <CardContent className="p-6 text-center">
                  <h2 className="text-xl font-bold mb-2">Bem-vindo ao curso</h2>
                  <p className="text-muted-foreground mb-4">
                    Selecione uma aula no menu lateral para começar a aprender.
                  </p>
                </CardContent>
              </Card>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
