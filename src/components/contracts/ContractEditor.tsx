
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

interface ContractEditorProps {
  clientId: string;
  templateId?: string;
  initialContent?: string;
  onSave: () => void;
  onCancel: () => void;
}

export function ContractEditor({
  clientId,
  templateId,
  initialContent = "",
  onSave,
  onCancel
}: ContractEditorProps) {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState(initialContent);
  const [value, setValue] = useState("0");
  const [isSaving, setIsSaving] = useState(false);
  const { toast } = useToast();

  const handleSave = async () => {
    if (!title.trim()) {
      toast({
        title: "Erro",
        description: "O título do contrato é obrigatório",
        variant: "destructive"
      });
      return;
    }

    try {
      setIsSaving(true);
      
      const { error } = await supabase
        .from('contracts')
        .insert({
          title,
          content,
          client_id: clientId,
          template_id: templateId || null,
          value: parseFloat(value) || 0,
          type: templateId ? 'template' : 'custom',
          status: 'draft'
        });

      if (error) throw error;

      toast({
        title: "Contrato salvo",
        description: "O contrato foi salvo com sucesso",
      });
      
      onSave();
    } catch (error) {
      console.error('Erro ao salvar contrato:', error);
      toast({
        title: "Erro ao salvar",
        description: "Não foi possível salvar o contrato",
        variant: "destructive"
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="title">Título do Contrato</Label>
        <Input
          id="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Digite o título do contrato"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="value">Valor do Contrato (R$)</Label>
        <Input
          id="value"
          type="number"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="0.00"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="content">Conteúdo do Contrato</Label>
        <Textarea
          id="content"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Digite o conteúdo do contrato"
          className="min-h-[400px] font-mono text-sm"
        />
      </div>

      <div className="flex justify-end space-x-2">
        <Button variant="outline" onClick={onCancel} disabled={isSaving}>
          Cancelar
        </Button>
        <Button onClick={handleSave} disabled={isSaving}>
          {isSaving ? "Salvando..." : "Salvar Contrato"}
        </Button>
      </div>
    </div>
  );
}
