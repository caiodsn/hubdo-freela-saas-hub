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
import { FileText, Check, CheckCircle } from "lucide-react";
import html2pdf from "html2pdf.js";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from "@/components/ui/collapsible";

export default function ContractEditorPage() {
  const { clientId, templateId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const existingContract = location.state?.contract;
  
  // Contract data
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [processedContent, setProcessedContent] = useState("");
  const [value, setValue] = useState("0");
  const [status, setStatus] = useState("draft");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [paymentMethods, setPaymentMethods] = useState<string[]>([]);
  const [customPaymentMethod, setCustomPaymentMethod] = useState("");
  const [customConditions, setCustomConditions] = useState<string[]>([]);
  const [customCondition, setCustomCondition] = useState("");
  
  // UI state
  const [isSaving, setIsSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [client, setClient] = useState<any>(null);
  const [services, setServices] = useState<any[]>([]);
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState("client");
  
  // Tab completion tracking
  const [tabsCompleted, setTabsCompleted] = useState({
    client: false,
    services: false,
    conditions: false,
    deadlines: false,
    details: false
  });
  
  const { toast } = useToast();

  useEffect(() => {
    if (existingContract) {
      setTitle(existingContract.title || "");
      setContent(existingContract.content || "");
      setValue(existingContract.value?.toString() || "0");
      setStatus(existingContract.status || "draft");
      setStartDate(existingContract.start_date ? new Date(existingContract.start_date).toISOString().split('T')[0] : "");
      setEndDate(existingContract.end_date ? new Date(existingContract.end_date).toISOString().split('T')[0] : "");
      setPaymentMethods(existingContract.payment_methods || []);
      setCustomConditions(existingContract.custom_conditions || []);
      setSelectedServices(existingContract.selected_services || []);
      setIsEditing(true);
      
      // Mark tabs as completed
      setTabsCompleted({
        client: true,
        services: Boolean(existingContract.services?.length),
        conditions: Boolean(existingContract.custom_conditions),
        deadlines: Boolean(existingContract.start_date && existingContract.end_date),
        details: Boolean(existingContract.title && existingContract.content)
      });
    }
  }, [existingContract]);

  useEffect(() => {
    if (clientId) {
      fetchClient(clientId);
      setTabsCompleted(prev => ({...prev, client: true}));
      setActiveTab("client_services");
    }
  }, [clientId]);

  useEffect(() => {
    if (templateId && !isEditing) {
      fetchTemplate(templateId);
    }
  }, [templateId, isEditing]);
  
  useEffect(() => {
    if (clientId) {
      fetchServices();
    }
  }, [clientId]);

  useEffect(() => {
    if (client && content) {
      let processed = content;
      
      Object.keys(client).forEach(key => {
        const regex = new RegExp(`{{${key}}}`, 'g');
        const value = client[key] || `{{${key}}}`;
        processed = processed.replace(
          regex, 
          `<span class="bg-[#FEF7CD] px-1 rounded" data-field="${key}">${value}</span>`
        );
      });
      
      setProcessedContent(processed);
    } else {
      setProcessedContent(content);
    }
  }, [content, client]);
  
  // Track tab completion
  useEffect(() => {
    setTabsCompleted(prev => ({
      ...prev,
      client: Boolean(clientId),
      services: selectedServices.length > 0,
      conditions: customConditions.length > 0 && parseFloat(value) > 0 && paymentMethods.length > 0,
      deadlines: Boolean(startDate && endDate),
      details: Boolean(title && content)
    }));
  }, [clientId, selectedServices, customConditions, startDate, endDate, value, paymentMethods, title, content]);

  const getInitialContractTemplate = (clientData: any, userData: any) => {
    return `
CONTRATANTE:
**${clientData?.company_name || `${clientData?.first_name} ${clientData?.last_name}`}**, inscrito(a) no CPF/CNPJ sob o nº **${clientData?.document_number || '{{CNPJ OU CPF}}'}**, com sede/residência à **${clientData?.address || '{{ENDEREÇO COMPLETO}}'}**, ${clientData?.legal_representative ? `neste ato representado(a) por **${clientData?.legal_representative}**,` : ''} doravante denominado(a) simplesmente CONTRATANTE.

E, de outro lado:

CONTRATADA:
**${userData?.company_name || '{{NOME DA SUA EMPRESA}}'}**, pessoa jurídica de direito privado, inscrita no CNPJ sob o nº **${userData?.document_number || '{{SEU CNPJ}}'}**, com sede à **${userData?.address || '{{SEU ENDEREÇO}}'}**, neste ato representada por seu(a) **{{CARGO}}**, Sr(a). **${userData?.name || '{{SEU NOME COMPLETO}}'}**, doravante denominada simplesmente CONTRATADA.

As partes acima qualificadas têm entre si, justas e contratadas, as cláusulas e condições seguintes, que mutuamente aceitam e se obrigam a cumprir, por si e seus sucessores, na melhor forma de direito.
`;
  };

  const fetchClient = async (id: string) => {
    try {
      const { data: clientData, error } = await supabase
        .from('clients')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;

      const { data: userData } = await supabase.auth.getUser();
      
      setClient(clientData);
      
      // Set initial contract content if it's a new contract
      if (!existingContract && !content) {
        setContent(getInitialContractTemplate(clientData, userData.user));
      }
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
  
  const fetchServices = async () => {
    try {
      const { data, error } = await supabase
        .from('services')
        .select('*');

      if (error) throw error;
      
      if (data) {
        setServices(data);
      }
    } catch (error) {
      console.error('Error fetching services:', error);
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
      
      // Prepare contract data
      const contractData = {
        title,
        content,
        client_id: clientId,
        template_id: templateId || null,
        value: parseFloat(value) || 0,
        type: templateId ? 'template' : 'custom',
        status,
        start_date: startDate || null,
        end_date: endDate || null,
        payment_methods: paymentMethods,
        custom_conditions: customConditions,
        selected_services: selectedServices,
        user_id: userData.user.id
      };
      
      if (isEditing && existingContract?.id) {
        const { error } = await supabase
          .from('contracts')
          .update({
            title,
            content,
            value: parseFloat(value) || 0,
            status,
            start_date: startDate || null,
            end_date: endDate || null,
            payment_methods: paymentMethods,
            custom_conditions: customConditions,
            selected_services: selectedServices,
            updated_at: new Date().toISOString()
          })
          .eq('id', existingContract.id);

        if (error) throw error;
        
        toast({
          title: "Contrato atualizado",
          description: "O contrato foi atualizado com sucesso",
        });
      } else {
        const { error } = await supabase
          .from('contracts')
          .insert(contractData);

        if (error) throw error;

        toast({
          title: "Contrato salvo",
          description: "O contrato foi salvo com sucesso",
        });
      }
      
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
      const clone = contractContent.cloneNode(true) as HTMLElement;
      
      const dynamicFields = clone.querySelectorAll('[data-field]');
      dynamicFields.forEach(field => {
        const span = field as HTMLSpanElement;
        span.className = '';
      });
      
      const header = document.createElement('div');
      header.innerHTML = `<h1 style="font-size: 18px; text-align: center; margin-bottom: 20px; font-weight: bold;">${title}</h1>`;
      clone.prepend(header);
      
      const options = {
        margin: 10,
        filename: `contrato-${title || 'sem-titulo'}.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2 },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
      };
      
      html2pdf().set(options).from(clone).save();
      
      toast({
        title: "PDF Exportado",
        description: "O contrato foi exportado como PDF com sucesso",
      });
    }
  };
  
  const addPaymentMethod = () => {
    if (customPaymentMethod.trim() && !paymentMethods.includes(customPaymentMethod.trim())) {
      setPaymentMethods([...paymentMethods, customPaymentMethod.trim()]);
      setCustomPaymentMethod('');
    }
  };
  
  const removePaymentMethod = (method: string) => {
    setPaymentMethods(paymentMethods.filter(m => m !== method));
  };

  const addCustomCondition = () => {
    if (customCondition.trim() && !customConditions.includes(customCondition.trim())) {
      setCustomConditions([...customConditions, customCondition.trim()]);
      setCustomCondition('');
    }
  };
  
  const removeCustomCondition = (condition: string) => {
    setCustomConditions(customConditions.filter(c => c !== condition));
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
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid grid-cols-4 mb-4">
              <TabsTrigger value="client_services" className="relative">
                Clientes e Serviços
                {(tabsCompleted.client && tabsCompleted.services) && (
                  <span className="absolute -top-1 -right-1">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                  </span>
                )}
              </TabsTrigger>
              <TabsTrigger value="conditions" className="relative">
                Condições
                {tabsCompleted.conditions && (
                  <span className="absolute -top-1 -right-1">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                  </span>
                )}
              </TabsTrigger>
              <TabsTrigger value="deadlines" className="relative">
                Prazos
                {tabsCompleted.deadlines && (
                  <span className="absolute -top-1 -right-1">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                  </span>
                )}
              </TabsTrigger>
              <TabsTrigger value="details" className="relative">
                Detalhes
                {tabsCompleted.details && (
                  <span className="absolute -top-1 -right-1">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                  </span>
                )}
              </TabsTrigger>
            </TabsList>
            
            {/* Combined Clients & Services Tab */}
            <TabsContent value="client_services" className="p-4 border rounded-md">
              <div className="space-y-6">
                {/* Client Section */}
                <div className="space-y-4">
                  <h3 className="text-lg font-medium">Cliente</h3>
                  {client ? (
                    <div className="bg-green-50 border border-green-200 p-4 rounded-md flex items-start">
                      <Check className="text-green-500 mt-1 mr-2" />
                      <div>
                        <h3 className="font-medium">Cliente selecionado</h3>
                        <p>
                          {client.company_name || `${client.first_name} ${client.last_name}`}
                          {client.email && ` - ${client.email}`}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-4">
                      <p className="text-muted-foreground">
                        Nenhum cliente selecionado. Volte para a página de contratos e selecione um cliente.
                      </p>
                      <Button 
                        variant="outline" 
                        className="mt-4"
                        onClick={() => navigate('/contracts')}
                      >
                        Voltar para Contratos
                      </Button>
                    </div>
                  )}
                </div>

                {/* Services Section */}
                <div className="space-y-4">
                  <h3 className="text-lg font-medium">Serviços</h3>
                  {services.length > 0 ? (
                    <div className="grid gap-2">
                      {services.map(service => (
                        <div key={service.id} className="flex items-center space-x-2 p-2 border rounded hover:bg-gray-50">
                          <Checkbox 
                            id={`service-${service.id}`}
                            checked={selectedServices.includes(service.id)}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                setSelectedServices([...selectedServices, service.id]);
                              } else {
                                setSelectedServices(selectedServices.filter(id => id !== service.id));
                              }
                            }}
                          />
                          <Label htmlFor={`service-${service.id}`} className="flex-1 cursor-pointer">
                            <div className="font-medium">{service.name}</div>
                            <div className="text-sm text-muted-foreground flex justify-between">
                              <span>{service.description}</span>
                              <span className="font-medium">R$ {service.price.toFixed(2)}</span>
                            </div>
                          </Label>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-muted-foreground">
                      Nenhum serviço cadastrado. Adicione serviços na seção de serviços.
                    </p>
                  )}
                </div>
                
                <div className="flex justify-end">
                  <Button onClick={() => setActiveTab("conditions")}>
                    Próximo: Condições
                  </Button>
                </div>
              </div>
            </TabsContent>
            
            {/* Conditions Tab */}
            <TabsContent value="conditions" className="p-4 border rounded-md">
              <div className="space-y-6">
                <div className="space-y-4">
                  <h3 className="text-lg font-medium">Condições e Pagamento</h3>
                  
                  {/* Payment Methods */}
                  <div className="space-y-4">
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
                      <Label>Formas de Pagamento</Label>
                      <div className="flex gap-2 items-center">
                        <Input
                          placeholder="Adicionar forma de pagamento"
                          value={customPaymentMethod}
                          onChange={(e) => setCustomPaymentMethod(e.target.value)}
                          className="flex-1"
                        />
                        <Button 
                          type="button" 
                          onClick={addPaymentMethod}
                          disabled={!customPaymentMethod.trim()}
                        >
                          Adicionar
                        </Button>
                      </div>
                      
                      <div className="mt-2 space-y-2">
                        {paymentMethods.map((method, index) => (
                          <div key={index} className="flex items-center justify-between bg-gray-50 p-2 rounded border">
                            <span>{method}</span>
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              className="h-8 w-8 p-0" 
                              onClick={() => removePaymentMethod(method)}
                            >
                              &times;
                            </Button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Custom Conditions */}
                  <div className="space-y-2">
                    <Label>Condições Adicionais</Label>
                    <div className="flex gap-2 items-center">
                      <Input
                        placeholder="Adicionar condição personalizada"
                        value={customCondition}
                        onChange={(e) => setCustomCondition(e.target.value)}
                        className="flex-1"
                      />
                      <Button 
                        type="button" 
                        onClick={addCustomCondition}
                        disabled={!customCondition.trim()}
                      >
                        Adicionar
                      </Button>
                    </div>
                    
                    <div className="mt-2 space-y-2">
                      {customConditions.map((condition, index) => (
                        <div key={index} className="flex items-center justify-between bg-gray-50 p-2 rounded border">
                          <span>{condition}</span>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="h-8 w-8 p-0" 
                            onClick={() => removeCustomCondition(condition)}
                          >
                            &times;
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                
                <div className="flex justify-between">
                  <Button variant="outline" onClick={() => setActiveTab("client_services")}>
                    Voltar
                  </Button>
                  <Button onClick={() => setActiveTab("deadlines")}>
                    Próximo: Prazos
                  </Button>
                </div>
              </div>
            </TabsContent>
            
            {/* Deadlines Tab */}
            <TabsContent value="deadlines" className="p-4 border rounded-md">
              <div className="space-y-4">
                <h3 className="text-lg font-medium">Prazos do Contrato</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                
                <div className="flex justify-between">
                  <Button variant="outline" onClick={() => setActiveTab("conditions")}>
                    Voltar
                  </Button>
                  <Button onClick={() => setActiveTab("details")}>
                    Próximo: Detalhes
                  </Button>
                </div>
              </div>
            </TabsContent>
            
            {/* Details Tab */}
            <TabsContent value="details" className="p-4 border rounded-md">
              <div className="space-y-6">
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
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="content">Conteúdo do Contrato</Label>
                  <div className="mb-2 flex flex-wrap gap-2">
                    {client && (
                      <ClientDataInsert 
                        client={client} 
                        onInsert={(field) => {
                          setContent(prev => `${prev} {{${field}}}`)
                        }} 
                      />
                    )}
                    {selectedServices.length > 0 && services.length > 0 && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          const servicesText = selectedServices
                            .map(id => services.find(s => s.id === id))
                            .filter(Boolean)
                            .map(service => `- ${service.name}: R$ ${service.price.toFixed(2)}`)
                            .join('\n');
                          setContent(prev => `${prev}\n\nServiços Contratados:\n${servicesText}`);
                        }}
                      >
                        Inserir Serviços
                      </Button>
                    )}
                  </div>
                  <RichTextEditor 
                    value={content} 
                    onChange={setContent}
                    className="min-h-[300px]"
                  />
                </div>
                
                <Collapsible className="space-y-2 border p-4 rounded-md bg-gray-50">
                  <div className="flex justify-between items-center">
                    <Label>Visualização do Contrato</Label>
                    <CollapsibleTrigger asChild>
                      <Button variant="outline" size="sm">
                        Ver Prévia
                      </Button>
                    </CollapsibleTrigger>
                  </div>
                  <CollapsibleContent>
                    <div className="mt-4 flex justify-end">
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
                      className="p-4 bg-white min-h-[200px] rounded border mt-2"
                      dangerouslySetInnerHTML={{ __html: processedContent }}
                    />
                  </CollapsibleContent>
                </Collapsible>
                
                <div className="flex justify-between">
                  <div className="space-x-2">
                    <Button variant="outline" onClick={() => setActiveTab("deadlines")}>
                      Voltar
                    </Button>
                    <Button variant="outline" onClick={handleCancel} disabled={isSaving}>
                      Cancelar
                    </Button>
                  </div>
                  <Button onClick={handleSave} disabled={isSaving}>
                    {isSaving ? "Salvando..." : isEditing ? "Atualizar Contrato" : "Salvar Contrato"}
                  </Button>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
