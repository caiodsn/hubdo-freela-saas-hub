
import { useState, useRef, ChangeEvent } from 'react';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Course } from '@/types/courses';
import { useToast } from '@/hooks/use-toast';

interface NewCourseDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCourseCreated: () => void;
}

const IDEAL_IMAGE_DIMENSIONS = '1280x720px';

const formSchema = z.object({
  title: z.string().min(3, { message: 'O título precisa ter pelo menos 3 caracteres' }),
  description: z.string().optional(),
  cover_image: z.string().url({ message: 'URL inválida' }).optional().or(z.literal('')),
  checkout_url: z.string().url({ message: 'URL inválida' }).optional().or(z.literal('')),
  access_type: z.enum(['free', 'paid', 'locked']),
});

type FormValues = z.infer<typeof formSchema>;

export default function NewCourseDialog({ 
  open, 
  onOpenChange, 
  onCourseCreated 
}: NewCourseDialogProps) {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [coverImageUploading, setCoverImageUploading] = useState(false);
  const [coverImageFile, setCoverImageFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: '',
      description: '',
      cover_image: '',
      checkout_url: '',
      access_type: 'locked',
    },
  });

  const uploadImageToSupabase = async (file: File) => {
    setCoverImageUploading(true);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 10)}.${fileExt}`;
      const { data, error } = await supabase
        .storage
        .from('course-images')
        .upload(fileName, file, { upsert: false });

      if (error) throw error;

      const { data: publicUrlData } = supabase
        .storage
        .from('course-images')
        .getPublicUrl(fileName);

      if (!publicUrlData?.publicUrl) throw new Error('Erro ao obter URL da imagem');

      form.setValue('cover_image', publicUrlData.publicUrl);
      toast({ title: 'Imagem enviada!', description: 'Imagem de capa enviada e pronta para uso no curso.'});
    } catch (error) {
      toast({ 
        title: 'Erro ao enviar imagem', 
        description: 'Não foi possível enviar a imagem de capa. Tente novamente.', 
        variant: 'destructive' 
      });
      form.setValue('cover_image', '');
      setCoverImageFile(null);
    }
    setCoverImageUploading(false);
  };

  const handleImageSelect = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    if (file) {
      setCoverImageFile(file);
      uploadImageToSupabase(file);
    }
  };

  const handleBrowseImage = () => {
    fileInputRef.current?.click();
  };

  const onSubmit = async (values: FormValues) => {
    setIsSubmitting(true);

    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const userId = sessionData.session?.user?.id;

      if (!userId) {
        throw new Error('Usuário não autenticado');
      }

      const { error } = await supabase
        .from('courses')
        .insert({
          title: values.title,
          description: values.description || null,
          cover_image: values.cover_image || null,
          checkout_url: values.checkout_url || null,
          access_type: values.access_type,
          user_id: userId,
        });

      if (error) throw error;

      toast({
        title: 'Curso criado com sucesso!',
        description: `O curso "${values.title}" foi criado.`,
      });

      onCourseCreated();
      onOpenChange(false);
      form.reset();
      setCoverImageFile(null);
    } catch (error) {
      console.error('Error creating course:', error);
      toast({
        title: 'Erro ao criar curso',
        description: 'Ocorreu um erro ao criar o curso. Tente novamente.',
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
          <DialogTitle>Criar Novo Curso</DialogTitle>
        </DialogHeader>
        
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 mt-4">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Título do Curso</FormLabel>
                  <FormControl>
                    <Input placeholder="Digite o título do curso" {...field} />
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
                      placeholder="Descreva o curso brevemente" 
                      rows={3} 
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
              name="cover_image"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Imagem de Capa
                  </FormLabel>
                  <FormControl>
                    <div className="flex flex-col gap-2">
                      <input 
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        style={{ display: 'none' }}
                        onChange={handleImageSelect}
                        disabled={coverImageUploading || isSubmitting}
                      />
                      <Button 
                        type="button" 
                        onClick={handleBrowseImage}
                        disabled={coverImageUploading || isSubmitting}
                        variant="outline"
                      >
                        {coverImageUploading ? "Enviando..." : "Selecionar Imagem"}
                      </Button>
                      {field.value && (
                        <img 
                          src={field.value} 
                          alt="Prévia da Imagem de Capa" 
                          className="w-full max-w-xs rounded mt-2 border"
                          style={{ aspectRatio: '16/9', objectFit: 'cover' }}
                        />
                      )}
                      <span className="text-xs text-muted-foreground">
                        Dimensões ideais: <span className="font-semibold">{IDEAL_IMAGE_DIMENSIONS}</span>
                      </span>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="checkout_url"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>URL da Página de Vendas</FormLabel>
                  <FormControl>
                    <Input placeholder="http://exemplo.com/comprar" {...field} value={field.value || ''} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="access_type"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tipo de Acesso</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione o tipo de acesso" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="free">Gratuito</SelectItem>
                      <SelectItem value="paid">Pago</SelectItem>
                      <SelectItem value="locked">Restrito</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => { onOpenChange(false); }}
                disabled={isSubmitting || coverImageUploading}
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={isSubmitting || coverImageUploading}>
                {isSubmitting ? 'Criando...' : 'Criar Curso'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
