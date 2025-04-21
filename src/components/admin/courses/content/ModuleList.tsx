
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ChevronDown, ChevronUp, Edit, PlusCircle, Trash2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CourseModule, CourseLesson } from '@/types';
import { supabase } from '@/integrations/supabase/client';
import { AddLessonDialog } from './AddLessonDialog';
import { EditModuleDialog } from './EditModuleDialog';
import LessonItem from './LessonItem';

// Define props interfaces for the imported components
export interface AddLessonDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  moduleId: string;
  moduleName: string;
  onLessonAdded: () => void;
  position: number;
}

export interface EditModuleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  module: CourseModule;
  onUpdate: () => void;
}

interface ModuleListProps {
  modules: CourseModule[];
  courseId: string;
  onModulesChange: () => void;
}

export default function ModuleList({ modules, courseId, onModulesChange }: ModuleListProps) {
  const [expandedModules, setExpandedModules] = useState<Record<string, boolean>>(
    modules.reduce((acc, module) => ({ ...acc, [module.id]: true }), {})
  );
  const [currentModule, setCurrentModule] = useState<CourseModule | null>(null);
  const [isAddLessonOpen, setIsAddLessonOpen] = useState(false);
  const [isEditModuleOpen, setIsEditModuleOpen] = useState(false);
  
  // Get lessons for all modules
  const { data: lessonsMap = {}, refetch: refetchLessons } = useQuery({
    queryKey: ['admin-course-lessons', courseId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('course_lessons')
        .select('*')
        .in('module_id', modules.map(m => m.id))
        .order('position', { ascending: true });
        
      if (error) throw error;
      
      // Group lessons by module_id
      return (data as CourseLesson[]).reduce<Record<string, CourseLesson[]>>((acc, lesson) => {
        if (!acc[lesson.module_id]) {
          acc[lesson.module_id] = [];
        }
        acc[lesson.module_id].push(lesson);
        return acc;
      }, {});
    },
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
            onLessonAdded={refetchLessons}
            position={lessonsMap[currentModule.id]?.length || 0}
          />
          
          <EditModuleDialog
            open={isEditModuleOpen}
            onOpenChange={setIsEditModuleOpen}
            module={currentModule}
            onUpdate={onModulesChange}
          />
        </>
      )}
    </div>
  );
}
