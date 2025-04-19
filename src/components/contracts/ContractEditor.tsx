
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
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
  onSave: () => void;
  onCancel: () => void;
}

export function ContractEditor({
  clientId,
  templateId,
  onSave,
  onCancel
}: ContractEditorProps) {
  const [value, setValue] = useState("0");
  const [status, setStatus] = useState("draft");
  const [isSaving, setIsSaving] = useState(false);
  const [title, setTitle] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [paymentMethods, setPaymentMethods] = useState<string[]>([]);
  const [customPaymentMethod, setCustomPaymentMethod] = useState("");
  const [customConditions, setCustomConditions] = useState<string[]>([]);
  const [customCondition, setCustomCondition] = useState("");
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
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
      
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user) throw new Error("User not authenticated");
      
      const { error } = await supabase
        .from('contracts')
        .insert({
          title,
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
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4">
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
        <div className="flex gap-2">
          <Input
            placeholder="Adicionar forma de pagamento"
            value={customPaymentMethod}
            onChange={(e) => setCustomPaymentMethod(e.target.value)}
          />
          <Button onClick={addPaymentMethod} type="button">
            Adicionar
          </Button>
        </div>
        {paymentMethods.map((method, index) => (
          <div key={index} className="flex justify-between items-center p-2 bg-gray-50 rounded">
            <span>{method}</span>
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => removePaymentMethod(method)}
            >
              Remover
            </Button>
          </div>
        ))}
      </div>

      <div className="space-y-2">
        <Label>Condições Adicionais</Label>
        <div className="flex gap-2">
          <Input
            placeholder="Adicionar condição"
            value={customCondition}
            onChange={(e) => setCustomCondition(e.target.value)}
          />
          <Button onClick={addCustomCondition} type="button">
            Adicionar
          </Button>
        </div>
        {customConditions.map((condition, index) => (
          <div key={index} className="flex justify-between items-center p-2 bg-gray-50 rounded">
            <span>{condition}</span>
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => removeCustomCondition(condition)}
            >
              Remover
            </Button>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-4">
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
