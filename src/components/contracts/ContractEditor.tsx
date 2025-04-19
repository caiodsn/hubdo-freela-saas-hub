
import { useState } from "react";
import { Button } from "@/components/ui/button";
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
import { SlateEditor } from "@/components/contracts/SlateEditor";
import { Descendant } from "slate";

interface ContractEditorProps {
  clientId: string;
  templateId?: string;
  initialContent?: string | Descendant[];
  onSave: () => void;
  onCancel: () => void;
}

// Helper function to convert plain text to SlateJS format
const textToSlateValue = (text: string): Descendant[] => {
  // Split by double newlines for paragraphs
  const paragraphs = text.split(/\n\n+/);
  return paragraphs.map(paragraph => ({
    type: 'paragraph',
    children: [{ text: paragraph }]
  }));
};

// Convert SlateJS content back to HTML
const slateToHtml = (nodes: Descendant[]): string => {
  return nodes.map(node => {
    if ('type' in node) {
      let html = '';
      const element = node as any;
      
      // Process children first
      const childrenHtml = element.children.map((child: any) => {
        let text = child.text;
        if (child.bold) text = `<strong>${text}</strong>`;
        if (child.italic) text = `<em>${text}</em>`;
        if (child.underline) text = `<u>${text}</u>`;
        return text;
      }).join('');
      
      // Wrap children based on node type
      switch(element.type) {
        case 'paragraph':
          html = `<p>${childrenHtml}</p>`;
          break;
        case 'heading-one':
          html = `<h1>${childrenHtml}</h1>`;
          break;
        case 'heading-two':
          html = `<h2>${childrenHtml}</h2>`;
          break;
        case 'heading-three':
          html = `<h3>${childrenHtml}</h3>`;
          break;
        case 'bulleted-list':
          html = `<ul>${childrenHtml}</ul>`;
          break;
        case 'numbered-list':
          html = `<ol>${childrenHtml}</ol>`;
          break;
        case 'list-item':
          html = `<li>${childrenHtml}</li>`;
          break;
        default:
          html = childrenHtml;
      }
      
      // Apply alignment if present
      if (element.align) {
        html = `<div style="text-align: ${element.align}">${html}</div>`;
      }
      
      return html;
    }
    return '';
  }).join('\n');
};

export function ContractEditor({
  clientId,
  templateId,
  initialContent = "",
  onSave,
  onCancel
}: ContractEditorProps) {
  const [title, setTitle] = useState("");
  const [slateContent, setSlateContent] = useState<Descendant[]>(() => {
    if (typeof initialContent === 'string') {
      return textToSlateValue(initialContent);
    }
    return initialContent as Descendant[] || textToSlateValue("");
  });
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
      
      // Convert Slate content to HTML for storage
      const htmlContent = slateToHtml(slateContent);
      
      const { error } = await supabase
        .from('contracts')
        .insert({
          title,
          content: htmlContent,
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
    const htmlContent = slateToHtml(slateContent);
    const element = document.createElement('div');
    element.innerHTML = htmlContent;
    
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
        <SlateEditor
          value={slateContent}
          onChange={setSlateContent}
          className="min-h-[400px]"
        />
      </div>

      <div className="flex justify-end space-x-2">
        <Button variant="outline" onClick={onCancel} disabled={isSaving}>
          Cancelar
        </Button>
        <Button variant="outline" onClick={handleExportPDF} disabled={slateContent.length === 0} className="flex items-center gap-2">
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
