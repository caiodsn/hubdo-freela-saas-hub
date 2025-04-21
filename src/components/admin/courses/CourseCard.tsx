
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Edit, Trash2, Users, BookOpen } from 'lucide-react';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Course } from '@/types/courses';
import EditCourseDialog from './EditCourseDialog';
import DeleteCourseDialog from './DeleteCourseDialog';
import { EnrollmentsDialog } from './EnrollmentsDialog';

interface CourseCardProps {
  course: Course;
  onUpdate: () => void;
}

export default function CourseCard({ course, onUpdate }: CourseCardProps) {
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isEnrollmentsDialogOpen, setIsEnrollmentsDialogOpen] = useState(false);
  const navigate = useNavigate();

  const getAccessTypeBadge = (type: Course['access_type']) => {
    switch (type) {
      case 'free':
        return <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">Gratuito</Badge>;
      case 'paid':
        return <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">Pago</Badge>;
      case 'locked':
        return <Badge variant="outline" className="bg-gray-50 text-gray-700 border-gray-200">Restrito</Badge>;
      default:
        return null;
    }
  };

  return (
    <>
      <Card className="overflow-hidden flex flex-col hover:shadow-md transition-shadow">
        <div
          className="h-48 bg-cover bg-center cursor-pointer"
          style={{ 
            backgroundImage: course.cover_image 
              ? `url(${course.cover_image})` 
              : 'linear-gradient(to right, #4776E6, #8E54E9)' 
          }}
          onClick={() => navigate(`/admin/courses/${course.id}`)}
        />
        
        <CardHeader className="pt-4 pb-2">
          <div className="flex justify-between items-start">
            <h3 
              className="font-semibold text-lg cursor-pointer line-clamp-2"
              onClick={() => navigate(`/admin/courses/${course.id}`)}
            >
              {course.title}
            </h3>
            {getAccessTypeBadge(course.access_type)}
          </div>
        </CardHeader>
        
        <CardContent className="py-2 flex-1">
          {course.description && (
            <p className="text-sm text-muted-foreground line-clamp-3">{course.description}</p>
          )}
        </CardContent>
        
        <CardFooter className="border-t p-3 flex justify-between">
          <Button variant="ghost" size="sm" onClick={() => setIsEnrollmentsDialogOpen(true)}>
            <Users className="h-4 w-4 mr-2" />
            Alunos
          </Button>
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => navigate(`/admin/courses/${course.id}/content`)}
            >
              <BookOpen className="h-4 w-4 mr-2" />
              Conteúdo
            </Button>
            <Button variant="outline" size="sm" onClick={() => setIsEditDialogOpen(true)}>
              <Edit className="h-4 w-4" />
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              className="text-red-500 hover:text-red-600" 
              onClick={() => setIsDeleteDialogOpen(true)}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </CardFooter>
      </Card>
      
      <EditCourseDialog
        open={isEditDialogOpen}
        onOpenChange={setIsEditDialogOpen}
        course={course}
        onUpdate={onUpdate}
      />
      
      <DeleteCourseDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        courseId={course.id}
        courseTitle={course.title}
        onDelete={onUpdate}
      />
      
      <EnrollmentsDialog
        open={isEnrollmentsDialogOpen}
        onOpenChange={setIsEnrollmentsDialogOpen}
        courseId={course.id}
        courseTitle={course.title}
      />
    </>
  );
}
