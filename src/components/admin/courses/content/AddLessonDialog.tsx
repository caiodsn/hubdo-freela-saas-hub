
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { supabase } from '@/integrations/supabase/client';
import { 
  Dialog, DialogContent, DialogHeader, 
  DialogTitle, DialogFooter 
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
// Fix the import to use the correct component name (Editor instead of RichTextEditor)
import { Editor } from './RichTextEditor';
import { useToast } from '@/hooks/use-toast';

// Define the correct props interface
export interface AddLessonDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  moduleId: string;
  moduleName: string;
  onLessonAdded: () => void;
  position: number;
}

const formSchema = z.object({
  title: z.string().min(3, { message: 'O título precisa ter pelo menos 3 caracteres' }),
  description: z.string().optional(),
  content_type: z.enum(['video', 'text', 'pdf']),
  video_url: z.string().url().optional().or(z.literal('')),
  content: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

export function AddLessonDialog({ 
  open, 
  onOpenChange, 
  moduleId, 
  moduleName,
  onLessonAdded,
  position 
}: AddLessonDialogProps) {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedContentType, setSelectedContentType] = useState<'video' | 'text' | 'pdf'>('video');

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: '',
      description: '',
      content_type: 'video',
      video_url: '',
      content: '',
    },
  });

  const onSubmit = async (values: FormValues) => {
    setIsSubmitting(true);
    
    try {
      const { error } = await supabase
        .from('course_lessons')
        .insert({
          title: values.title,
          description: values.description || null,
          content_type: values.content_type,
          video_url: values.content_type === 'video' ? values.video_url : null,
          content: values.content_type === 'text' ? values.content : null,
          position: position,
          module_id: moduleId,
        });

      if (error) throw error;

      toast({
        title: 'Aula adicionada com sucesso!',
        description: `A aula "${values.title}" foi adicionada ao módulo.`,
      });

      onLessonAdded();
      onOpenChange(false);
      form.reset();
    } catch (error) {
      console.error('Error adding lesson:', error);
      toast({
        title: 'Erro ao adicionar aula',
        description: 'Ocorreu um erro ao adicionar a aula. Tente novamente.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleContentTypeChange = (value: string) => {
    if (value === 'video' || value === 'text' || value === 'pdf') {
      setSelectedContentType(value);
      form.setValue('content_type', value);
    }
  };
  
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[650px]">
        <DialogHeader>
          <DialogTitle>Adicionar Aula ao Módulo: {moduleName}</DialogTitle>
        </DialogHeader>
        
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 mt-4">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Título da Aula</FormLabel>
                  <FormControl>
                    <Input placeholder="Digite o título da aula" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Descrição</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Descreva brevemente o conteúdo desta aula" 
                      rows={2} 
                      {...field} 
                      value={field.value || ''}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="content_type"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tipo de Conteúdo</FormLabel>
                  <Select 
                    onValueChange={handleContentTypeChange} 
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione o tipo de conteúdo" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="video">Vídeo</SelectItem>
                      <SelectItem value="text">Texto</SelectItem>
                      <SelectItem value="pdf">PDF (em breve)</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            {selectedContentType === 'video' && (
              <FormField
                control={form.control}
                name="video_url"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>URL do Vídeo</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="https://www.youtube.com/embed/..." 
                        {...field} 
                        value={field.value || ''}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}
            
            {selectedContentType === 'text' && (
              <FormField
                control={form.control}
                name="content"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Conteúdo da Aula</FormLabel>
                    <FormControl>
                      <Editor 
                        value={field.value || ''} 
                        onChange={field.onChange}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}
            
            {selectedContentType === 'pdf' && (
              <div className="p-4 border border-dashed rounded-md text-center text-muted-foreground">
                Recurso para upload de PDF será implementado em breve.
              </div>
            )}
            
            <DialogFooter>
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => onOpenChange(false)}
                disabled={isSubmitting}
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Salvando...' : 'Adicionar Aula'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
