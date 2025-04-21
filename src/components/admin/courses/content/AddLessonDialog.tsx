
import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { extendedSupabase as supabase } from '@/integrations/supabase/extended-client';
import { useToast } from '@/hooks/use-toast';
import { Editor } from '@/components/admin/courses/content/RichTextEditor';

const lessonSchema = z.object({
  title: z.string().min(1, 'O título é obrigatório'),
  description: z.string().optional(),
  content_type: z.enum(['video', 'text', 'pdf']),
  video_url: z.string().url('URL inválida').optional().or(z.literal('')),
  content: z.string().optional(),
  pdf_url: z.string().url('URL inválida').optional().or(z.literal('')),
});

type LessonFormValues = z.infer<typeof lessonSchema>;

interface AddLessonDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  moduleId: string;
  moduleName: string;
  onLessonAdded: () => void;
  position: number;
}

export function AddLessonDialog({
  open,
  onOpenChange,
  moduleId,
  moduleName,
  onLessonAdded,
  position,
}: AddLessonDialogProps) {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [editorContent, setEditorContent] = useState('');

  const form = useForm<LessonFormValues>({
    resolver: zodResolver(lessonSchema),
    defaultValues: {
      title: '',
      description: '',
      content_type: 'video',
      video_url: '',
      content: '',
      pdf_url: '',
    },
  });

  const contentType = form.watch('content_type');

  useEffect(() => {
    if (contentType === 'text') {
      form.setValue('content', editorContent);
    }
  }, [editorContent, contentType, form]);

  async function onSubmit(data: LessonFormValues) {
    setIsLoading(true);

    try {
      const { error } = await supabase.from('course_lessons').insert({
        title: data.title,
        description: data.description,
        content_type: data.content_type,
        video_url: data.content_type === 'video' ? data.video_url : null,
        content: data.content_type === 'text' ? data.content : null,
        pdf_url: data.content_type === 'pdf' ? data.pdf_url : null,
        module_id: moduleId,
        position: position,
      });

      if (error) throw error;

      toast({
        title: 'Aula adicionada',
        description: `A aula "${data.title}" foi adicionada com sucesso ao módulo "${moduleName}".`,
      });

      form.reset();
      setEditorContent('');
      onOpenChange(false);
      onLessonAdded();
    } catch (error: any) {
      toast({
        title: 'Erro ao adicionar aula',
        description: error.message || 'Ocorreu um erro ao adicionar a aula.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Adicionar Nova Aula</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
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
                  <FormLabel>Descrição (opcional)</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Digite uma breve descrição da aula" {...field} />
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
                  <FormControl>
                    <RadioGroup
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      className="flex flex-col space-y-1"
                    >
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="video" id="video" />
                        <Label htmlFor="video">Vídeo</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="text" id="text" />
                        <Label htmlFor="text">Texto</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="pdf" id="pdf" />
                        <Label htmlFor="pdf">PDF</Label>
                      </div>
                    </RadioGroup>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {contentType === 'video' && (
              <FormField
                control={form.control}
                name="video_url"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>URL do Vídeo</FormLabel>
                    <FormControl>
                      <Input placeholder="https://..." {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            {contentType === 'text' && (
              <div className="space-y-2">
                <FormLabel>Conteúdo</FormLabel>
                <Editor 
                  initialValue={editorContent} 
                  onChange={(content) => setEditorContent(content)}
                />
                <FormField
                  control={form.control}
                  name="content"
                  render={() => (
                    <FormItem>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            )}

            {contentType === 'pdf' && (
              <FormField
                control={form.control}
                name="pdf_url"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>URL do PDF</FormLabel>
                    <FormControl>
                      <Input placeholder="https://..." {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            <DialogFooter>
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => onOpenChange(false)}
                disabled={isLoading}
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading ? 'Salvando...' : 'Salvar Aula'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
