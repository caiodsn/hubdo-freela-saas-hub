
import { useState } from "react";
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

interface CustomContractDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CustomContractDialog({ 
  open, 
  onOpenChange 
}: CustomContractDialogProps) {
  const [selectedClientId, setSelectedClientId] = useState<string>("");
  
  // Fetch clients for the dropdown
  const { data: clients, isLoading } = useQuery({
    queryKey: ['clients'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('clients')
        .select('id, first_name, last_name, company_name')
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data;
    },
    enabled: open // Only fetch when dialog is open
  });

  const handleClientSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedClientId(e.target.value);
  };

  const handleNext = () => {
    if (selectedClientId) {
      // Here we would proceed to the text editor, but for now we just log
      console.log("Selected client ID:", selectedClientId);
      // For now just close the dialog
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Selecione o Cliente</DialogTitle>
        </DialogHeader>
        
        <div className="py-4">
          <div className="space-y-4">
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
              {isLoading && <p className="text-sm text-muted-foreground">Carregando clientes...</p>}
            </div>
          </div>
        </div>
        
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button onClick={handleNext} disabled={!selectedClientId}>
            Próximo
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
