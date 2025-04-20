
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from "@/integrations/supabase/client";
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { Course, CourseModule, CourseLesson } from '@/types';
import { ChevronLeft, Plus, Pencil, Trash2, GripVertical, BookOpen, ArrowUpDown, ArrowDown, ArrowUp, Lock, CheckCircle2 } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { AddModuleDialog } from '@/components/admin/courses/content/AddModuleDialog';
import { EditModuleDialog } from '@/components/admin/courses/content/EditModuleDialog';
import { DeleteModuleDialog } from '@/components/admin/courses/content/DeleteModuleDialog';
import { AddLessonDialog } from '@/components/admin/courses/content/AddLessonDialog';
import { EditLessonDialog } from '@/components/admin/courses/content/EditLessonDialog';
import { DeleteLessonDialog } from '@/components/admin/courses/content/DeleteLessonDialog';

export default function CourseContentPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [addModuleDialogOpen, setAddModuleDialogOpen] = useState(false);
  const [editModuleDialogOpen, setEditModuleDialogOpen] = useState(false);
  const [deleteModuleDialogOpen, setDeleteModuleDialogOpen] = useState(false);
  const [selectedModule, setSelectedModule] = useState<CourseModule | null>(null);
  
  const [addLessonDialogOpen, setAddLessonDialogOpen] = useState(false);
  const [editLessonDialogOpen, setEditLessonDialogOpen] = useState(false);
  const [deleteLessonDialogOpen, setDeleteLessonDialogOpen] = useState(false);
  const [selectedLesson, setSelectedLesson] = useState<CourseLesson | null>(null);
  const [selectedModuleForLesson, setSelectedModuleForLesson] = useState<CourseModule | null>(null);
  
  // Fetch course details
  const { data: course, isLoading: courseLoading, error: courseError } = useQuery({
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
  
  // Fetch course modules
  const { data: modules, isLoading: modulesLoading } = useQuery({
    queryKey: ['courseModules', id],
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
  
  // Fetch lessons for all modules
  const { data: allLessons, isLoading: lessonsLoading } = useQuery({
    queryKey: ['courseLessons', id],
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
  
  // Reorder module mutation
  const reorderModuleMutation = useMutation({
    mutationFn: async ({ moduleId, direction }: { moduleId: string, direction: 'up' | 'down' }) => {
      if (!modules) return;
      
      const currentModule = modules.find(m => m.id === moduleId);
      if (!currentModule) return;
      
      const currentIndex = modules.findIndex(m => m.id === moduleId);
      let swapWithIndex;
      
      if (direction === 'up' && currentIndex > 0) {
        swapWithIndex = currentIndex - 1;
      } else if (direction === 'down' && currentIndex < modules.length - 1) {
        swapWithIndex = currentIndex + 1;
      } else {
        return;
      }
      
      const swapWithModule = modules[swapWithIndex];
      
      // Swap positions
      const updates = [
        { id: currentModule.id, position: swapWithModule.position },
        { id: swapWithModule.id, position: currentModule.position }
      ];
      
      for (const update of updates) {
        await supabase
          .from('course_modules')
          .update({ position: update.position })
          .eq('id', update.id);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['courseModules', id] });
    },
    onError: (error: any) => {
      toast({
        title: "Erro ao reordenar módulos",
        description: error.message || "Ocorreu um erro ao reordenar os módulos",
        variant: "destructive",
      });
    }
  });
  
  // Reorder lesson mutation
  const reorderLessonMutation = useMutation({
    mutationFn: async ({ 
      lessonId, 
      direction 
    }: { 
      lessonId: string, 
      direction: 'up' | 'down' 
    }) => {
      if (!allLessons) return;
      
      const currentLesson = allLessons.find(l => l.id === lessonId);
      if (!currentLesson) return;
      
      // Get lessons in the same module
      const moduleLessons = allLessons.filter(l => l.module_id === currentLesson.module_id)
        .sort((a, b) => a.position - b.position);
      
      const currentIndex = moduleLessons.findIndex(l => l.id === lessonId);
      let swapWithIndex;
      
      if (direction === 'up' && currentIndex > 0) {
        swapWithIndex = currentIndex - 1;
      } else if (direction === 'down' && currentIndex < moduleLessons.length - 1) {
        swapWithIndex = currentIndex + 1;
      } else {
        return;
      }
      
      const swapWithLesson = moduleLessons[swapWithIndex];
      
      // Swap positions
      const updates = [
        { id: currentLesson.id, position: swapWithLesson.position },
        { id: swapWithLesson.id, position: currentLesson.position }
      ];
      
      for (const update of updates) {
        await supabase
          .from('course_lessons')
          .update({ position: update.position })
          .eq('id', update.id);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['courseLessons', id] });
    },
    onError: (error: any) => {
      toast({
        title: "Erro ao reordenar aulas",
        description: error.message || "Ocorreu um erro ao reordenar as aulas",
        variant: "destructive",
      });
    }
  });
  
  // Handle errors
  useEffect(() => {
    if (courseError) {
      console.error("Error loading course:", courseError);
      toast({
        title: "Erro ao carregar curso",
        description: "Não foi possível carregar os detalhes do curso",
        variant: "destructive",
      });
      navigate("/admin/courses");
    }
  }, [courseError, navigate, toast]);
  
  // Get lessons for a specific module
  const getLessonsForModule = (moduleId: string) => {
    if (!allLessons) return [];
    return allLessons
      .filter(lesson => lesson.module_id === moduleId)
      .sort((a, b) => a.position - b.position);
  };
  
  // Handle module dialog actions
  const handleAddModule = () => {
    setAddModuleDialogOpen(true);
  };
  
  const handleEditModule = (module: CourseModule) => {
    setSelectedModule(module);
    setEditModuleDialogOpen(true);
  };
  
  const handleDeleteModule = (module: CourseModule) => {
    setSelectedModule(module);
    setDeleteModuleDialogOpen(true);
  };
  
  // Handle lesson dialog actions
  const handleAddLesson = (module: CourseModule) => {
    setSelectedModuleForLesson(module);
    setAddLessonDialogOpen(true);
  };
  
  const handleEditLesson = (lesson: CourseLesson) => {
    setSelectedLesson(lesson);
    setEditLessonDialogOpen(true);
  };
  
  const handleDeleteLesson = (lesson: CourseLesson) => {
    setSelectedLesson(lesson);
    setDeleteLessonDialogOpen(true);
  };
  
  // Success handlers
  const handleSuccess = () => {
    queryClient.invalidateQueries({ queryKey: ['courseModules', id] });
    queryClient.invalidateQueries({ queryKey: ['courseLessons', id] });
  };
  
  // Loading states
  const isLoading = courseLoading || modulesLoading || lessonsLoading;
  
  // Render content type badge
  const renderContentTypeBadge = (type: string) => {
    switch (type) {
      case 'video':
        return <Badge className="bg-blue-100 text-blue-800">Vídeo</Badge>;
      case 'pdf':
        return <Badge className="bg-red-100 text-red-800">PDF</Badge>;
      case 'text':
        return <Badge className="bg-green-100 text-green-800">Texto</Badge>;
      default:
        return <Badge className="bg-gray-100 text-gray-800">{type}</Badge>;
    }
  };
  
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => navigate("/admin/courses")}
          >
            <ChevronLeft className="h-4 w-4 mr-1" />
            Voltar
          </Button>
          
          <h1 className="text-2xl font-bold">
            {courseLoading ? (
              <Skeleton className="h-8 w-[200px]" />
            ) : (
              course?.title
            )}
          </h1>
          
          {course && (
            <Badge className={course.access_type === 'locked' 
              ? 'bg-gray-800 text-white' 
              : 'bg-green-600 text-white'
            }>
              {course.access_type === 'locked' ? (
                <><Lock size={12} className="mr-1" /> Bloqueado</>
              ) : (
                <><CheckCircle2 size={12} className="mr-1" /> Livre</>
              )}
            </Badge>
          )}
        </div>
        
        <Button 
          onClick={handleAddModule}
        >
          <Plus className="h-4 w-4 mr-2" />
          Novo Módulo
        </Button>
      </div>
      
      {isLoading ? (
        <div className="space-y-4">
          {Array(3).fill(null).map((_, i) => (
            <Skeleton key={i} className="h-[200px] w-full" />
          ))}
        </div>
      ) : modules && modules.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center">
            <BookOpen className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-lg font-medium mb-2">Nenhum módulo encontrado</h3>
            <p className="text-muted-foreground mb-4">
              Adicione módulos ao seu curso para organizar o conteúdo.
            </p>
            <Button onClick={handleAddModule}>
              <Plus className="h-4 w-4 mr-2" />
              Adicionar Módulo
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {modules?.map((module, index) => {
            const lessons = getLessonsForModule(module.id || '');
            
            return (
              <Card key={module.id} className="border">
                <CardHeader className="bg-muted/50">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <GripVertical className="h-5 w-5 text-muted-foreground cursor-move opacity-50" />
                        <CardTitle>{module.title}</CardTitle>
                      </div>
                      {module.description && (
                        <CardDescription className="mt-1">
                          {module.description}
                        </CardDescription>
                      )}
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <div className="flex items-center">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => reorderModuleMutation.mutate({ moduleId: module.id || '', direction: 'up' })}
                          disabled={index === 0 || reorderModuleMutation.isPending}
                          className="h-8 w-8 p-0"
                        >
                          <ArrowUp className="h-4 w-4" />
                          <span className="sr-only">Mover para cima</span>
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => reorderModuleMutation.mutate({ moduleId: module.id || '', direction: 'down' })}
                          disabled={index === modules.length - 1 || reorderModuleMutation.isPending}
                          className="h-8 w-8 p-0"
                        >
                          <ArrowDown className="h-4 w-4" />
                          <span className="sr-only">Mover para baixo</span>
                        </Button>
                      </div>
                      
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEditModule(module)}
                      >
                        <Pencil className="h-4 w-4" />
                        <span className="sr-only">Editar</span>
                      </Button>
                      
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDeleteModule(module)}
                        className="text-red-500 hover:text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                        <span className="sr-only">Excluir</span>
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-medium">Aulas ({lessons.length})</h3>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleAddLesson(module)}
                    >
                      <Plus className="h-4 w-4 mr-1" />
                      Adicionar Aula
                    </Button>
                  </div>
                  
                  {lessons.length === 0 ? (
                    <div className="text-center py-8 border rounded-lg bg-muted/20">
                      <p className="text-muted-foreground text-sm">
                        Nenhuma aula encontrada neste módulo
                      </p>
                    </div>
                  ) : (
                    <div className="border rounded-lg divide-y">
                      {lessons.map((lesson, lessonIndex) => (
                        <div
                          key={lesson.id}
                          className="p-4 flex items-start justify-between hover:bg-muted/20"
                        >
                          <div className="flex items-start gap-3">
                            <div className="mt-1">
                              <GripVertical className="h-5 w-5 text-muted-foreground cursor-move opacity-50" />
                            </div>
                            
                            <div>
                              <h4 className="font-medium">{lesson.title}</h4>
                              <div className="flex items-center gap-2 mt-1">
                                {renderContentTypeBadge(lesson.content_type)}
                                {lesson.release_days !== null && (
                                  <Badge variant="outline" className="text-xs">
                                    Liberação: {lesson.release_days} dias
                                  </Badge>
                                )}
                              </div>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-1">
                            <div className="flex">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => reorderLessonMutation.mutate({ lessonId: lesson.id || '', direction: 'up' })}
                                disabled={lessonIndex === 0 || reorderLessonMutation.isPending}
                                className="h-8 w-8 p-0"
                              >
                                <ArrowUp className="h-4 w-4" />
                                <span className="sr-only">Mover para cima</span>
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => reorderLessonMutation.mutate({ lessonId: lesson.id || '', direction: 'down' })}
                                disabled={lessonIndex === lessons.length - 1 || reorderLessonMutation.isPending}
                                className="h-8 w-8 p-0"
                              >
                                <ArrowDown className="h-4 w-4" />
                                <span className="sr-only">Mover para baixo</span>
                              </Button>
                            </div>
                            
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleEditLesson(lesson)}
                              className="h-8 w-8 p-0"
                            >
                              <Pencil className="h-4 w-4" />
                              <span className="sr-only">Editar</span>
                            </Button>
                            
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDeleteLesson(lesson)}
                              className="h-8 w-8 p-0 text-red-500 hover:text-red-700 hover:bg-red-50"
                            >
                              <Trash2 className="h-4 w-4" />
                              <span className="sr-only">Excluir</span>
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
      
      {/* Dialogs */}
      {addModuleDialogOpen && (
        <AddModuleDialog 
          courseId={id || ''} 
          open={addModuleDialogOpen}
          onClose={() => setAddModuleDialogOpen(false)}
          onSuccess={handleSuccess}
          position={(modules?.length || 0)}
        />
      )}
      
      {editModuleDialogOpen && selectedModule && (
        <EditModuleDialog 
          module={selectedModule}
          open={editModuleDialogOpen}
          onClose={() => setEditModuleDialogOpen(false)}
          onSuccess={handleSuccess}
        />
      )}
      
      {deleteModuleDialogOpen && selectedModule && (
        <DeleteModuleDialog 
          module={selectedModule}
          open={deleteModuleDialogOpen}
          onClose={() => setDeleteModuleDialogOpen(false)}
          onSuccess={handleSuccess}
        />
      )}
      
      {addLessonDialogOpen && selectedModuleForLesson && (
        <AddLessonDialog 
          module={selectedModuleForLesson}
          open={addLessonDialogOpen}
          onClose={() => setAddLessonDialogOpen(false)}
          onSuccess={handleSuccess}
          position={getLessonsForModule(selectedModuleForLesson.id || '').length}
        />
      )}
      
      {editLessonDialogOpen && selectedLesson && (
        <EditLessonDialog 
          lesson={selectedLesson}
          open={editLessonDialogOpen}
          onClose={() => setEditLessonDialogOpen(false)}
          onSuccess={handleSuccess}
        />
      )}
      
      {deleteLessonDialogOpen && selectedLesson && (
        <DeleteLessonDialog 
          lesson={selectedLesson}
          open={deleteLessonDialogOpen}
          onClose={() => setDeleteLessonDialogOpen(false)}
          onSuccess={handleSuccess}
        />
      )}
    </div>
  );
}
