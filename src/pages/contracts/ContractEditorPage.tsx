
import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RichTextEditor } from "@/components/contracts/RichTextEditor";
import { ClientDataInsert } from "@/components/contracts/ClientDataInsert";

export default function ContractEditorPage() {
  const { clientId, templateId } = useParams();
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [value, setValue] = useState("0");
  const [isSaving, setIsSaving] = useState(false);
  const [client, setClient] = useState<any>(null);
  const { toast } = useToast();

  // Fetch client data
  useEffect(() => {
    if (clientId) {
      fetchClient(clientId);
    }
  }, [clientId]);

  // Fetch template if provided
  useEffect(() => {
    if (templateId) {
      fetchTemplate(templateId);
    }
  }, [templateId]);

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
      
      const { error } = await supabase
        .from('contracts')
        .insert({
          title,
          content,
          client_id: clientId,
          template_id: templateId || null,
          value: parseFloat(value) || 0,
          type: templateId ? 'template' : 'custom',
          status: 'draft',
          user_id: userData.user.id
        });

      if (error) throw error;

      toast({
        title: "Contrato salvo",
        description: "O contrato foi salvo com sucesso",
      });
      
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

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Editor de Contrato</h1>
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

          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={handleCancel} disabled={isSaving}>
              Cancelar
            </Button>
            <Button onClick={handleSave} disabled={isSaving}>
              {isSaving ? "Salvando..." : "Salvar Contrato"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
