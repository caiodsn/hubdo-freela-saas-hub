
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { extendedSupabase as supabase } from '@/integrations/supabase/extended-client';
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
import { CourseModule } from '@/types';
import { useToast } from '@/hooks/use-toast';

export interface EditModuleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  module: CourseModule;
  onUpdate: () => void;
}

const formSchema = z.object({
  title: z.string().min(3, { message: 'O título precisa ter pelo menos 3 caracteres' }),
  description: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

export function EditModuleDialog({ 
  open, 
  onOpenChange, 
  module, 
  onUpdate 
}: EditModuleDialogProps) {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: module.title,
      description: module.description || '',
    },
  });

  const onSubmit = async (values: FormValues) => {
    setIsSubmitting(true);
    
    try {
      const { error } = await supabase
        .from('course_modules')
        .update({
          title: values.title,
          description: values.description || null,
          updated_at: new Date().toISOString(),
        })
        .eq('id', module.id);

      if (error) throw error;

      toast({
        title: 'Módulo atualizado com sucesso!',
        description: `As alterações no módulo "${values.title}" foram salvas.`,
      });

      onUpdate();
      onOpenChange(false);
    } catch (error) {
      console.error('Error updating module:', error);
      toast({
        title: 'Erro ao atualizar módulo',
        description: 'Ocorreu um erro ao atualizar o módulo. Tente novamente.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[550px]">
        <DialogHeader>
          <DialogTitle>Editar Módulo</DialogTitle>
        </DialogHeader>
        
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 mt-4">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Título do Módulo</FormLabel>
                  <FormControl>
                    <Input placeholder="Digite o título do módulo" {...field} />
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
                      placeholder="Descreva o conteúdo deste módulo" 
                      rows={3} 
                      {...field} 
                      value={field.value || ''}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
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
                {isSubmitting ? 'Salvando...' : 'Salvar Alterações'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

export default EditModuleDialog;
