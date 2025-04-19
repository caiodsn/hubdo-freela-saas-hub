
import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { ContractEditor } from "./ContractEditor";

interface TemplateContractDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function TemplateContractDialog({ 
  open, 
  onOpenChange 
}: TemplateContractDialogProps) {
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>("");
  const [selectedClientId, setSelectedClientId] = useState<string>("");
  const [step, setStep] = useState<"selection" | "editor">("selection");
  const [templateContent, setTemplateContent] = useState<string>("");
  
  // Fetch templates
  const { data: templates, isLoading: templatesLoading } = useQuery({
    queryKey: ['contract_templates'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('contract_templates')
        .select('*')
        .order('title', { ascending: true });

      if (error) throw error;
      return data;
    },
    enabled: open
  });

  // Fetch clients
  const { data: clients, isLoading: clientsLoading } = useQuery({
    queryKey: ['clients'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('clients')
        .select('id, first_name, last_name, company_name')
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data;
    },
    enabled: open
  });

  // Fetch template content when template is selected
  useEffect(() => {
    if (selectedTemplateId) {
      const template = templates?.find(t => t.id === selectedTemplateId);
      if (template) {
        setTemplateContent(template.content);
      }
    }
  }, [selectedTemplateId, templates]);

  const handleTemplateSelect = (value: string) => {
    setSelectedTemplateId(value);
  };

  const handleClientSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedClientId(e.target.value);
  };

  const handleNext = () => {
    if (selectedTemplateId && selectedClientId) {
      setStep("editor");
    }
  };

  const handleCancel = () => {
    setStep("selection");
  };

  const handleSave = () => {
    setStep("selection");
    setSelectedTemplateId("");
    setSelectedClientId("");
    onOpenChange(false);
  };

  // Reset state when dialog closes
  const handleOpenChange = (isOpen: boolean) => {
    if (!isOpen) {
      setStep("selection");
      setSelectedTemplateId("");
      setSelectedClientId("");
    }
    onOpenChange(isOpen);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className={step === "editor" ? "sm:max-w-[800px]" : "sm:max-w-[600px]"}>
        <DialogHeader>
          <DialogTitle>
            {step === "selection" ? "Selecione um Modelo e Cliente" : "Editor de Contrato"}
          </DialogTitle>
        </DialogHeader>
        
        {step === "selection" ? (
          <div className="py-4 space-y-6">
            <div className="space-y-2">
              <Label htmlFor="client">Cliente</Label>
              <select
                id="client"
                className="w-full p-2 border rounded-md"
                value={selectedClientId}
                onChange={handleClientSelect}
              >
                <option value="">Selecione um cliente</option>
                {clients?.map((client) => (
                  <option key={client.id} value={client.id}>
                    {client.company_name || `${client.first_name} ${client.last_name}`}
                  </option>
                ))}
              </select>
              {clientsLoading && <p className="text-sm text-muted-foreground">Carregando clientes...</p>}
            </div>

            <div className="space-y-2">
              <Label>Selecione um modelo</Label>
              {templatesLoading ? (
                <p className="text-sm text-muted-foreground">Carregando modelos...</p>
              ) : (
                <RadioGroup 
                  value={selectedTemplateId}
                  onValueChange={handleTemplateSelect}
                  className="space-y-3"
                >
                  {templates?.map((template) => (
                    <div 
                      key={template.id} 
                      className="flex items-center space-x-2 border p-3 rounded-md"
                    >
                      <RadioGroupItem value={template.id} id={template.id} />
                      <Label htmlFor={template.id} className="flex-1 cursor-pointer">
                        <div className="font-medium">{template.title}</div>
                        <div className="text-sm text-muted-foreground">
                          Categoria: {template.category}
                        </div>
                      </Label>
                    </div>
                  ))}
                </RadioGroup>
              )}
            </div>
            
            <DialogFooter>
              <Button variant="outline" onClick={() => onOpenChange(false)}>
                Cancelar
              </Button>
              <Button 
                onClick={handleNext} 
                disabled={!selectedTemplateId || !selectedClientId}
              >
                Próximo
              </Button>
            </DialogFooter>
          </div>
        ) : (
          <ContractEditor 
            clientId={selectedClientId}
            templateId={selectedTemplateId}
            initialContent={templateContent}
            onSave={handleSave}
            onCancel={handleCancel}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
