
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ChevronDown, ChevronUp, Edit, PlusCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CourseModule, CourseLesson } from '@/types/courses';
import { extendedSupabase as supabase } from '@/integrations/supabase/extended-client';
import { AddLessonDialog } from './AddLessonDialog';
import { EditModuleDialog } from './EditModuleDialog';
import LessonItem from './LessonItem';
import { useToast } from '@/hooks/use-toast';

interface ModuleListProps {
  courseId: string;
}

export default function ModuleList({ courseId }: ModuleListProps) {
  const [expandedModules, setExpandedModules] = useState<Record<string, boolean>>({});
  const [currentModule, setCurrentModule] = useState<CourseModule | null>(null);
  const [isAddLessonOpen, setIsAddLessonOpen] = useState(false);
  const [isEditModuleOpen, setIsEditModuleOpen] = useState(false);
  const { toast } = useToast();
  
  const { data: modules = [], refetch: refetchModules } = useQuery({
    queryKey: ['admin-course-modules', courseId],
    queryFn: async () => {
      try {
        const { data, error } = await supabase
          .from('course_modules')
          .select('*')
          .eq('course_id', courseId)
          .order('position', { ascending: true });
          
        if (error) throw error;
        return data as CourseModule[];
      } catch (err) {
        console.error('Error fetching modules:', err);
        toast({
          title: "Erro ao carregar módulos",
          description: "Ocorreu um erro ao carregar os módulos do curso.",
          variant: "destructive"
        });
        return [];
      }
    },
  });

  const { data: lessonsMap = {}, refetch: refetchLessons } = useQuery({
    queryKey: ['admin-course-lessons', courseId],
    queryFn: async () => {
      try {
        const { data, error } = await supabase
          .from('course_lessons')
          .select('*')
          .in('module_id', modules.map(m => m.id))
          .order('position', { ascending: true });
          
        if (error) throw error;
        
        return (data as CourseLesson[]).reduce<Record<string, CourseLesson[]>>((acc, lesson) => {
          if (!acc[lesson.module_id]) {
            acc[lesson.module_id] = [];
          }
          acc[lesson.module_id].push(lesson);
          return acc;
        }, {});
      } catch (err) {
        console.error('Error fetching lessons:', err);
        toast({
          title: "Erro ao carregar aulas",
          description: "Ocorreu um erro ao carregar as aulas dos módulos.",
          variant: "destructive"
        });
        return {};
      }
    },
    enabled: modules.length > 0,
  });

  const toggleModule = (moduleId: string) => {
    setExpandedModules(prev => ({
      ...prev,
      [moduleId]: !prev[moduleId]
    }));
  };
  
  const handleAddLesson = (module: CourseModule) => {
    setCurrentModule(module);
    setIsAddLessonOpen(true);
  };
  
  const handleEditModule = (module: CourseModule) => {
    setCurrentModule(module);
    setIsEditModuleOpen(true);
  };
  
  const handleLessonUpdated = () => {
    refetchLessons();
  };

  const handleModuleUpdated = () => {
    refetchModules();
  };

  return (
    <div className="space-y-6">
      {modules.map((module) => (
        <Card key={module.id}>
          <CardHeader className="flex flex-row items-center justify-between py-4">
            <div className="flex items-center space-x-2">
              <Button 
                variant="ghost" 
                size="sm"
                className="h-8 w-8 p-0"
                onClick={() => toggleModule(module.id)}
              >
                {expandedModules[module.id] ? (
                  <ChevronUp className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
              </Button>
              <CardTitle className="text-xl">{module.title}</CardTitle>
            </div>
            <div className="flex space-x-2">
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => handleAddLesson(module)}
              >
                <PlusCircle className="h-4 w-4 mr-2" />
                Adicionar Aula
              </Button>
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => handleEditModule(module)}
              >
                <Edit className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          
          {expandedModules[module.id] && (
            <CardContent>
              {module.description && (
                <p className="text-sm text-muted-foreground mb-4">{module.description}</p>
              )}
              
              <div className="space-y-3">
                {lessonsMap[module.id]?.length > 0 ? (
                  lessonsMap[module.id].map((lesson) => (
                    <LessonItem 
                      key={lesson.id}
                      lesson={lesson}
                      onUpdate={handleLessonUpdated}
                    />
                  ))
                ) : (
                  <div className="py-4 text-center text-muted-foreground">
                    <p>Nenhuma aula neste módulo</p>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="mt-2"
                      onClick={() => handleAddLesson(module)}
                    >
                      <PlusCircle className="h-4 w-4 mr-2" />
                      Adicionar Primeira Aula
                    </Button>
                  </div>
                )}
              </div>
            </CardContent>
          )}
        </Card>
      ))}
      
      {currentModule && (
        <>
          <AddLessonDialog
            open={isAddLessonOpen}
            onOpenChange={setIsAddLessonOpen}
            moduleId={currentModule.id}
            moduleName={currentModule.title}
            onLessonAdded={() => refetchLessons()}
            position={lessonsMap[currentModule.id]?.length || 0}
          />
          
          <EditModuleDialog
            open={isEditModuleOpen}
            onOpenChange={setIsEditModuleOpen}
            module={currentModule}
            onUpdate={handleModuleUpdated}
          />
        </>
      )}
    </div>
  );
}
