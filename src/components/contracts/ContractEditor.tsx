
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { FileText } from "lucide-react";
import html2pdf from "html2pdf.js";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";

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
  const [status, setStatus] = useState("draft");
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
      
      // Get current user
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user) throw new Error("User not authenticated");
      
      const { error } = await supabase
        .from('contracts')
        .insert({
          title,
          content,
          client_id: clientId,
          template_id: templateId || null,
          value: parseFloat(value) || 0,
          type: templateId ? 'template' : 'custom',
          status,
          user_id: userData.user.id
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

  const handleExportPDF = () => {
    const element = document.createElement('div');
    element.innerHTML = content;
    
    const options = {
      margin: 10,
      filename: `contrato-${title || 'sem-titulo'}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2 },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };
    
    html2pdf().set(options).from(element).save();
    
    toast({
      title: "PDF Exportado",
      description: "O contrato foi exportado como PDF com sucesso",
    });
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

      <div className="grid grid-cols-2 gap-4">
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
          <Label htmlFor="status">Status do Contrato</Label>
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger>
              <SelectValue placeholder="Selecione o status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="draft">Rascunho</SelectItem>
              <SelectItem value="active">Ativo</SelectItem>
              <SelectItem value="completed">Concluído</SelectItem>
              <SelectItem value="canceled">Cancelado</SelectItem>
            </SelectContent>
          </Select>
        </div>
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
        <Button variant="outline" onClick={handleExportPDF} disabled={!content} className="flex items-center gap-2">
          <FileText className="h-4 w-4" />
          Exportar PDF
        </Button>
        <Button onClick={handleSave} disabled={isSaving}>
          {isSaving ? "Salvando..." : "Salvar Contrato"}
        </Button>
      </div>
    </div>
  );
}
