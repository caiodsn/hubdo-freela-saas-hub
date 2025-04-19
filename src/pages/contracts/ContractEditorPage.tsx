
import { useState, useEffect } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RichTextEditor } from "@/components/contracts/RichTextEditor";
import { ClientDataInsert } from "@/components/contracts/ClientDataInsert";
import { FileText } from "lucide-react";
import html2pdf from "html2pdf.js";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function ContractEditorPage() {
  const { clientId, templateId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  
  const existingContract = location.state?.contract;
  
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [processedContent, setProcessedContent] = useState("");
  const [value, setValue] = useState("0");
  const [status, setStatus] = useState("draft");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [client, setClient] = useState<any>(null);
  const { toast } = useToast();

  // Initialize with existing contract data if editing
  useEffect(() => {
    if (existingContract) {
      setTitle(existingContract.title || "");
      setContent(existingContract.content || "");
      setValue(existingContract.value?.toString() || "0");
      setStatus(existingContract.status || "draft");
      setStartDate(existingContract.start_date ? new Date(existingContract.start_date).toISOString().split('T')[0] : "");
      setEndDate(existingContract.end_date ? new Date(existingContract.end_date).toISOString().split('T')[0] : "");
      setIsEditing(true);
    }
  }, [existingContract]);

  // Fetch client data
  useEffect(() => {
    if (clientId) {
      fetchClient(clientId);
    }
  }, [clientId]);

  // Fetch template if provided
  useEffect(() => {
    if (templateId && !isEditing) {
      fetchTemplate(templateId);
    }
  }, [templateId, isEditing]);

  // Process content to replace variables with client data
  useEffect(() => {
    if (client && content) {
      let processed = content;
      
      // Replace all {{field}} occurrences with actual client data
      Object.keys(client).forEach(key => {
        const regex = new RegExp(`{{${key}}}`, 'g');
        processed = processed.replace(regex, client[key] || `{{${key}}}`);
      });
      
      setProcessedContent(processed);
    } else {
      setProcessedContent(content);
    }
  }, [content, client]);

  const fetchClient = async (id: string) => {
    try {
      const { data, error } = await supabase
        .from('clients')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;
      setClient(data);
    } catch (error) {
      console.error('Error fetching client:', error);
      toast({
        title: "Erro",
        description: "Não foi possível carregar os dados do cliente",
        variant: "destructive"
      });
    }
  };

  const fetchTemplate = async (id: string) => {
    try {
      const { data, error } = await supabase
        .from('contract_templates')
        .select('title, content')
        .eq('id', id)
        .single();

      if (error) throw error;
      
      if (data) {
        setTitle(data.title);
        setContent(data.content);
      }
    } catch (error) {
      console.error('Error fetching template:', error);
    }
  };

  const handleSave = async () => {
    if (!title.trim()) {
      toast({
        title: "Erro",
        description: "O título do contrato é obrigatório",
        variant: "destructive"
      });
      return;
    }

    if (!clientId) {
      toast({
        title: "Erro",
        description: "Cliente não selecionado",
        variant: "destructive"
      });
      return;
    }

    try {
      setIsSaving(true);
      
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user) throw new Error("User not authenticated");
      
      if (isEditing && existingContract?.id) {
        // Update existing contract
        const { error } = await supabase
          .from('contracts')
          .update({
            title,
            content,
            value: parseFloat(value) || 0,
            status,
            start_date: startDate || null,
            end_date: endDate || null,
            updated_at: new Date().toISOString()
          })
          .eq('id', existingContract.id);

        if (error) throw error;
        
        toast({
          title: "Contrato atualizado",
          description: "O contrato foi atualizado com sucesso",
        });
      } else {
        // Insert new contract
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
            start_date: startDate || new Date().toISOString(),
            end_date: endDate || null,
            user_id: userData.user.id
          });

        if (error) throw error;

        toast({
          title: "Contrato salvo",
          description: "O contrato foi salvo com sucesso",
        });
      }
      
      // Navigate back to contracts page
      navigate('/contracts');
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

  const handleCancel = () => {
    navigate('/contracts');
  };

  const handleExportPDF = () => {
    const contractContent = document.getElementById('contract-content');
    
    if (contractContent) {
      const options = {
        margin: 10,
        filename: `contrato-${title || 'sem-titulo'}.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2 },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
      };
      
      // Create a clone of the element to modify it for PDF export
      const clone = contractContent.cloneNode(true) as HTMLElement;
      
      // Add a header with the contract title
      const header = document.createElement('div');
      header.innerHTML = `<h1 style="font-size: 18px; text-align: center; margin-bottom: 20px; font-weight: bold;">${title}</h1>`;
      clone.prepend(header);
      
      html2pdf().set(options).from(clone).save();
      
      toast({
        title: "PDF Exportado",
        description: "O contrato foi exportado como PDF com sucesso",
      });
    }
  };

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">{isEditing ? "Editar Contrato" : "Novo Contrato"}</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Detalhes do Contrato</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
              <Label htmlFor="status">Status</Label>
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
            
            <div className="space-y-2">
              <Label htmlFor="startDate">Data de Início</Label>
              <Input
                id="startDate"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="endDate">Data de Término</Label>
              <Input
                id="endDate"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
          </div>
            
          {client && (
            <ClientDataInsert 
              client={client} 
              onInsert={(field) => {
                setContent(prev => `${prev} {{${field}}}`)
              }} 
            />
          )}

          <div className="space-y-2">
            <Label htmlFor="content">Conteúdo do Contrato</Label>
            <RichTextEditor 
              value={content} 
              onChange={setContent}
              className="min-h-[500px]"
            />
          </div>
          
          {/* Preview section with processed content */}
          <div className="space-y-2 border p-4 rounded-md bg-gray-50">
            <div className="flex justify-between items-center">
              <Label>Visualização do Contrato (com dados do cliente)</Label>
              <Button
                type="button"
                variant="outline"
                onClick={handleExportPDF}
                size="sm"
                className="flex items-center gap-1"
              >
                <FileText className="h-4 w-4" />
                Exportar PDF
              </Button>
            </div>
            <div 
              id="contract-content"
              className="p-4 bg-white min-h-[200px] rounded border"
              dangerouslySetInnerHTML={{ __html: processedContent }}
            />
          </div>

          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={handleCancel} disabled={isSaving}>
              Cancelar
            </Button>
            <Button onClick={handleSave} disabled={isSaving}>
              {isSaving ? "Salvando..." : isEditing ? "Atualizar Contrato" : "Salvar Contrato"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
