
import React, { useState, useEffect } from "react";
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
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Course } from "@/types";

interface EditCourseDialogProps {
  open: boolean;
  course: Course;
  onClose: () => void;
  onSuccess: () => void;
}

export function EditCourseDialog({
  open,
  course,
  onClose,
  onSuccess,
}: EditCourseDialogProps) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [title, setTitle] = useState(course.title || "");
  const [description, setDescription] = useState(course.description || "");
  const [accessType, setAccessType] = useState<"free" | "locked">(
    course.access_type || "locked"
  );
  const [checkoutUrl, setCheckoutUrl] = useState(course.checkout_url || "");
  const [coverImageUrl, setCoverImageUrl] = useState(course.cover_image || "");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    setTitle(course.title || "");
    setDescription(course.description || "");
    setAccessType(course.access_type || "locked");
    setCheckoutUrl(course.checkout_url || "");
    setCoverImageUrl(course.cover_image || "");
  }, [course]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!title) {
      toast({
        title: "Erro",
        description: "O título do curso é obrigatório",
        variant: "destructive",
      });
      return;
    }

    try {
      setLoading(true);
      console.log("Atualizando curso ID:", course.id);

      // Simplificar o objeto de atualização
      const updatedCourse = {
        title,
        description: description || null,
        access_type: accessType,
        checkout_url: checkoutUrl || null,
        cover_image: coverImageUrl || null,
      };

      const { error } = await supabase
        .from("courses")
        .update(updatedCourse)
        .eq("id", course.id);

      if (error) {
        setErrorMessage(error.message ?? "Erro desconhecido ao atualizar o curso.");
        console.error("Erro ao atualizar curso:", error);
        throw error;
      }

      console.log("Curso atualizado com sucesso");
      toast({
        title: "Curso atualizado",
        description: "O curso foi atualizado com sucesso",
      });
      onSuccess();
    } catch (error: any) {
      setErrorMessage(error?.message || "Ocorreu um erro ao atualizar.");
      console.error("Error updating course:", error);
      toast({
        title: "Erro ao atualizar curso",
        description: error?.message || "Ocorreu um erro ao atualizar o curso",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Editar Curso</DialogTitle>
            <DialogDescription>
              Edite as informações do curso.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="title">Título do Curso *</Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Digite o título do curso"
                required
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="description">Descrição</Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Digite uma descrição para o curso"
                rows={4}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="coverImage">URL da Imagem de Capa</Label>
              <Input
                id="coverImage"
                value={coverImageUrl}
                onChange={(e) => setCoverImageUrl(e.target.value)}
                placeholder="https://exemplo.com/imagem.jpg"
              />
              <p className="text-sm text-muted-foreground">
                URL da imagem que será exibida como capa do curso
              </p>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="accessType">Tipo de Acesso</Label>
              <Select
                value={accessType}
                onValueChange={(value) => setAccessType(value as "free" | "locked")}
              >
                <SelectTrigger id="accessType">
                  <SelectValue placeholder="Selecione o tipo de acesso" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="free">Livre</SelectItem>
                  <SelectItem value="locked">Bloqueado</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {accessType === "locked" && (
              <div className="grid gap-2">
                <Label htmlFor="checkoutUrl">URL de Checkout</Label>
                <Input
                  id="checkoutUrl"
                  value={checkoutUrl}
                  onChange={(e) => setCheckoutUrl(e.target.value)}
                  placeholder="https://exemplo.com/pagamento"
                />
                <p className="text-sm text-muted-foreground">
                  Link para a página de pagamento/checkout do curso
                </p>
              </div>
            )}

            {errorMessage && (
              <div className="bg-red-100 text-red-700 rounded px-3 py-2 mb-3 text-sm">
                {errorMessage}
              </div>
            )}
          </div>

          <DialogFooter>
            <Button 
              type="button" 
              variant="outline" 
              onClick={onClose}
            >
              Cancelar
            </Button>
            <Button 
              type="submit" 
              disabled={loading || !title}
            >
              {loading ? "Salvando..." : "Salvar Alterações"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
