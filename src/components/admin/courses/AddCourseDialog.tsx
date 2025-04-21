
import React, { useState } from "react";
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
import { useAuth } from "@/contexts/AuthContext";

interface AddCourseDialogProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function AddCourseDialog({
  open,
  onClose,
  onSuccess,
}: AddCourseDialogProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [accessType, setAccessType] = useState<"free" | "locked">("locked");
  const [checkoutUrl, setCheckoutUrl] = useState("");
  const [coverImageUrl, setCoverImageUrl] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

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

    if (!user || !user.auth_id) {
      toast({
        title: "Erro de autenticação",
        description: "Você precisa estar autenticado para adicionar um curso",
        variant: "destructive",
      });
      return;
    }

    try {
      setLoading(true);
      console.log("Tentando adicionar curso para usuário:", user.auth_id);

      // Preparar os dados do curso - simplificar a consulta
      const newCourse = {
        title,
        description: description || null,
        access_type: accessType,
        checkout_url: checkoutUrl || null,
        cover_image: coverImageUrl || null,
        user_id: user.auth_id
      };

      const { error } = await supabase
        .from("courses")
        .insert(newCourse);

      if (error) {
        setErrorMessage(error.message ?? "Ocorreu um erro ao adicionar o curso");
        console.error("Erro ao inserir curso:", error);
        toast({
          title: "Erro ao adicionar curso",
          description: error.message || "Ocorreu um erro ao adicionar o curso",
          variant: "destructive",
        });
        return;
      }

      console.log("Curso adicionado com sucesso");
      toast({
        title: "Curso adicionado",
        description: "O curso foi adicionado com sucesso",
      });

      setTitle("");
      setDescription("");
      setAccessType("locked");
      setCheckoutUrl("");
      setCoverImageUrl("");

      onSuccess();
    } catch (error: any) {
      setErrorMessage(error?.message || "Ocorreu um erro inesperado.");
      console.error("Exceção ao adicionar curso:", error);
      toast({
        title: "Exceção ao adicionar curso",
        description: error?.message || "Ocorreu um erro inesperado ao adicionar o curso.",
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
            <DialogTitle>Adicionar Novo Curso</DialogTitle>
            <DialogDescription>
              Preencha as informações abaixo para criar um novo curso.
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
          </div>
          
          {errorMessage && (
            <div className="bg-red-100 text-red-700 rounded px-3 py-2 mb-3 text-sm">
              {errorMessage}
            </div>
          )}
          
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
              {loading ? "Adicionando..." : "Adicionar Curso"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
