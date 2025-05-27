
import { useState, ReactNode } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { CalendarIcon, Plus } from "lucide-react";
import { addDays } from "date-fns";

interface AddProposalDialogProps {
  children?: ReactNode;
}

export function AddProposalDialog({ children }: AddProposalDialogProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [validUntil, setValidUntil] = useState<Date | undefined>(addDays(new Date(), 30));
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [formData, setFormData] = useState({
    title: "",
    client_id: "",
    payment_terms: "à vista",
    notes: "",
    total_value: "",
  });

  // Fetch clients for the dropdown
  const { data: clients } = useQuery({
    queryKey: ["clients"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("clients")
        .select("*")
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return data || [];
    },
  });

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title || !formData.client_id || !validUntil) {
      toast({
        title: "Campos obrigatórios",
        description: "Título, cliente e data de validade são obrigatórios.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);

    try {
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      
      if (sessionError || !session?.user?.id) {
        toast({
          title: "Erro de autenticação",
          description: "Você precisa estar logado para criar propostas.",
          variant: "destructive",
        });
        return;
      }

      const proposalData = {
        title: formData.title,
        client_id: formData.client_id,
        valid_until: format(validUntil, 'yyyy-MM-dd'),
        payment_terms: formData.payment_terms,
        notes: formData.notes || null,
        total_value: formData.total_value ? parseFloat(formData.total_value) : 0,
        status: 'draft',
        user_id: session.user.id,
      };

      const { error } = await supabase
        .from("proposals")
        .insert(proposalData);

      if (error) throw error;

      // Invalidate proposals query to refresh the list
      await queryClient.invalidateQueries({ queryKey: ['proposals'] });

      toast({
        title: "Proposta criada",
        description: "A proposta foi criada com sucesso",
      });

      // Reset form
      setFormData({
        title: "",
        client_id: "",
        payment_terms: "à vista",
        notes: "",
        total_value: "",
      });
      setValidUntil(addDays(new Date(), 30));

      setOpen(false);
    } catch (error: any) {
      console.error("Error creating proposal:", error);
      toast({
        title: "Erro ao criar proposta",
        description: error.message || "Não foi possível criar a proposta. Tente novamente.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const getClientDisplayName = (client: any) => {
    if (client.type === 'individual') {
      return `${client.first_name || ''} ${client.last_name || ''}`.trim();
    } else {
      return client.trading_name || client.company_name || '';
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children || (
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Nova Proposta
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Nova Proposta</DialogTitle>
          <DialogDescription>
            Crie uma nova proposta comercial para seus clientes.
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Título da Proposta</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => handleInputChange("title", e.target.value)}
              placeholder="Ex: Proposta para Desenvolvimento de Website"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="client_id">Cliente</Label>
            <Select value={formData.client_id} onValueChange={(value) => handleInputChange("client_id", value)}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione um cliente" />
              </SelectTrigger>
              <SelectContent>
                {clients?.map((client) => (
                  <SelectItem key={client.id} value={client.id}>
                    {getClientDisplayName(client)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="total_value">Valor Total (R$)</Label>
            <Input
              id="total_value"
              type="number"
              step="0.01"
              min="0"
              value={formData.total_value}
              onChange={(e) => handleInputChange("total_value", e.target.value)}
              placeholder="0,00"
            />
          </div>

          <div className="space-y-2">
            <Label>Data de Validade</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    "w-full justify-start text-left font-normal",
                    !validUntil && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {validUntil ? format(validUntil, "dd/MM/yyyy", { locale: ptBR }) : <span>Selecione a data</span>}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0">
                <Calendar
                  mode="single"
                  selected={validUntil}
                  onSelect={setValidUntil}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>

          <div className="space-y-2">
            <Label htmlFor="payment_terms">Condições de Pagamento</Label>
            <Select value={formData.payment_terms} onValueChange={(value) => handleInputChange("payment_terms", value)}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione as condições" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="à vista">À Vista</SelectItem>
                <SelectItem value="30 dias">30 Dias</SelectItem>
                <SelectItem value="2x sem juros">2x Sem Juros</SelectItem>
                <SelectItem value="3x sem juros">3x Sem Juros</SelectItem>
                <SelectItem value="parcelado">Parcelado</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Observações</Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => handleInputChange("notes", e.target.value)}
              placeholder="Observações adicionais sobre a proposta..."
              rows={3}
            />
          </div>

          <div className="flex justify-end space-x-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Criando..." : "Criar Proposta"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
