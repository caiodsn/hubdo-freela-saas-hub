
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { useEffect, useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useNavigate } from "react-router-dom";

interface EditContractDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  contract: any;
}

export function EditContractDialog({ 
  open, 
  onOpenChange, 
  contract 
}: EditContractDialogProps) {
  const [status, setStatus] = useState<string>("draft");
  const [title, setTitle] = useState<string>("");
  const [value, setValue] = useState<string>("0");
  const [startDate, setStartDate] = useState<string>("");
  const [endDate, setEndDate] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();
  
  useEffect(() => {
    if (contract && open) {
      setStatus(contract.status || "draft");
      setTitle(contract.title || "");
      setValue(contract.value?.toString() || "0");
      setStartDate(contract.start_date ? new Date(contract.start_date).toISOString().split('T')[0] : "");
      setEndDate(contract.end_date ? new Date(contract.end_date).toISOString().split('T')[0] : "");
    }
  }, [contract, open]);

  const handleSave = async () => {
    if (!contract?.id) return;

    try {
      setIsLoading(true);
      
      const { error } = await supabase
        .from('contracts')
        .update({
          title,
          status,
          value: parseFloat(value),
          start_date: startDate || null,
          end_date: endDate || null,
        })
        .eq('id', contract.id);

      if (error) throw error;
      
      toast({
        title: "Sucesso",
        description: "Contrato atualizado com sucesso",
      });
      
      onOpenChange(false);
    } catch (error) {
      console.error('Error updating contract:', error);
      toast({
        title: "Erro",
        description: "Erro ao atualizar o contrato",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleEditFullContract = () => {
    if (contract?.client_id) {
      onOpenChange(false);
      navigate(`/contracts/editor/${contract.client_id}`, { 
        state: { contract } 
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Editar Contrato</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="title">Título</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Título do contrato"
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
            <Label htmlFor="value">Valor (R$)</Label>
            <Input
              id="value"
              type="number"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="Valor do contrato"
            />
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
        </div>
        
        <DialogFooter className="flex-col sm:flex-row sm:justify-between gap-2">
          <Button 
            variant="outline" 
            onClick={handleEditFullContract}
            className="w-full sm:w-auto"
          >
            Editar Conteúdo Completo
          </Button>
          <div className="flex gap-2 w-full sm:w-auto">
            <Button 
              variant="outline" 
              onClick={() => onOpenChange(false)}
              className="w-1/2 sm:w-auto"
            >
              Cancelar
            </Button>
            <Button 
              onClick={handleSave}
              disabled={isLoading}
              className="w-1/2 sm:w-auto"
            >
              {isLoading ? "Salvando..." : "Salvar"}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
