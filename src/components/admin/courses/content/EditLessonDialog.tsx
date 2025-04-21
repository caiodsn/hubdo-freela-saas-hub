
import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { extendedSupabase as supabase } from "@/integrations/supabase/extended-client";
import { useToast } from "@/hooks/use-toast";
import { CourseLesson } from '@/types';
import { Editor } from '@/components/admin/courses/content/RichTextEditor';

interface EditLessonDialogProps {
  lesson: CourseLesson;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUpdate: () => void;
}

export function EditLessonDialog({
  lesson,
  open,
  onOpenChange,
  onUpdate
}: EditLessonDialogProps) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [title, setTitle] = useState(lesson.title || "");
  const [contentType, setContentType] = useState<"video" | "pdf" | "text">(
    (lesson.content_type as "video" | "pdf" | "text") || "video"
  );
  const [videoUrl, setVideoUrl] = useState(lesson.video_url || "");
  const [pdfUrl, setPdfUrl] = useState(lesson.pdf_url || "");
  const [textContent, setTextContent] = useState(lesson.content || "");
  const [releaseDays, setReleaseDays] = useState<number | null>(lesson.release_days);
  
  useEffect(() => {
    // Reset form when lesson changes
    setTitle(lesson.title || "");
    setContentType((lesson.content_type as "video" | "pdf" | "text") || "video");
    setVideoUrl(lesson.video_url || "");
    setPdfUrl(lesson.pdf_url || "");
    setTextContent(lesson.content || "");
    setReleaseDays(lesson.release_days);
  }, [lesson]);
  
  const handleContentTypeChange = (value: string) => {
    setContentType(value as "video" | "pdf" | "text");
  };
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!title) {
      toast({
        title: "Erro",
        description: "O título da aula é obrigatório",
        variant: "destructive",
      });
      return;
    }
    
    // Validate based on content type
    if (contentType === 'video' && !videoUrl) {
      toast({
        title: "Erro",
        description: "A URL do vídeo é obrigatória",
        variant: "destructive",
      });
      return;
    } else if (contentType === 'pdf' && !pdfUrl) {
      toast({
        title: "Erro",
        description: "A URL do PDF é obrigatória",
        variant: "destructive",
      });
      return;
    }
    
    try {
      setLoading(true);
      
      const { error } = await supabase
        .from("course_lessons")
        .update({
          title,
          content_type: contentType,
          content: contentType === 'text' ? textContent : null,
          video_url: contentType === 'video' ? videoUrl : null,
          pdf_url: contentType === 'pdf' ? pdfUrl : null,
          release_days: releaseDays
        })
        .eq("id", lesson.id);
      
      if (error) throw error;
      
      toast({
        title: "Aula atualizada",
        description: "A aula foi atualizada com sucesso",
      });
      
      onUpdate();
      onOpenChange(false);
    } catch (error: any) {
      console.error("Error updating lesson:", error);
      toast({
        title: "Erro ao atualizar aula",
        description: error.message || "Ocorreu um erro ao atualizar a aula",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Editar Aula</DialogTitle>
            <DialogDescription>
              Atualize as informações da aula.
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="title">Título da Aula *</Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Digite o título da aula"
                required
              />
            </div>
            
            <div className="grid gap-2">
              <Label htmlFor="contentType">Tipo de Conteúdo</Label>
              <Select
                value={contentType}
                onValueChange={handleContentTypeChange}
              >
                <SelectTrigger id="contentType">
                  <SelectValue placeholder="Selecione o tipo de conteúdo" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="video">Vídeo</SelectItem>
                  <SelectItem value="pdf">PDF</SelectItem>
                  <SelectItem value="text">Texto</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <Tabs value={contentType} onValueChange={handleContentTypeChange}>
              <TabsList className="grid grid-cols-3">
                <TabsTrigger value="video">Vídeo</TabsTrigger>
                <TabsTrigger value="pdf">PDF</TabsTrigger>
                <TabsTrigger value="text">Texto</TabsTrigger>
              </TabsList>
              
              <TabsContent value="video" className="pt-4">
                <div className="grid gap-2">
                  <Label htmlFor="videoUrl">URL do Vídeo *</Label>
                  <Input
                    id="videoUrl"
                    value={videoUrl}
                    onChange={(e) => setVideoUrl(e.target.value)}
                    placeholder="https://www.youtube.com/watch?v=..."
                    required={contentType === 'video'}
                  />
                  <p className="text-sm text-muted-foreground">
                    Cole a URL do YouTube, Vimeo ou outra plataforma de vídeo
                  </p>
                </div>
              </TabsContent>
              
              <TabsContent value="pdf" className="pt-4">
                <div className="grid gap-2">
                  <Label htmlFor="pdfUrl">URL do PDF *</Label>
                  <Input
                    id="pdfUrl"
                    value={pdfUrl}
                    onChange={(e) => setPdfUrl(e.target.value)}
                    placeholder="https://exemplo.com/documento.pdf"
                    required={contentType === 'pdf'}
                  />
                  <p className="text-sm text-muted-foreground">
                    Cole a URL do documento PDF
                  </p>
                </div>
              </TabsContent>
              
              <TabsContent value="text" className="pt-4">
                <div className="grid gap-2">
                  <Label htmlFor="textContent">Conteúdo da Aula</Label>
                  <div className="border rounded-md">
                    <Editor
                      initialValue={textContent}
                      onChange={setTextContent}
                      className="min-h-[200px]"
                    />
                  </div>
                </div>
              </TabsContent>
            </Tabs>
            
            <div className="grid gap-2">
              <Label htmlFor="releaseDays">Dias para Liberação (opcional)</Label>
              <Input
                id="releaseDays"
                type="number"
                min="0"
                value={releaseDays === null ? '' : releaseDays}
                onChange={(e) => setReleaseDays(e.target.value === '' ? null : parseInt(e.target.value))}
                placeholder="0"
              />
              <p className="text-sm text-muted-foreground">
                Número de dias após a matrícula para liberar esta aula. Deixe em branco para liberar imediatamente.
              </p>
            </div>
          </div>
          
          <DialogFooter>
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => onOpenChange(false)}
            >
              Cancelar
            </Button>
            <Button 
              type="submit" 
              disabled={loading || !title || (contentType === 'video' && !videoUrl) || (contentType === 'pdf' && !pdfUrl)}
            >
              {loading ? "Salvando..." : "Salvar Alterações"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
