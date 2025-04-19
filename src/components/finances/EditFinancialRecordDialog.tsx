
import React, { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogHeader, 
  DialogTitle,
  DialogFooter
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { format, parse } from 'date-fns';
import { Calendar as CalendarIcon } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Tables } from "@/integrations/supabase/types";
import { useQueryClient } from '@tanstack/react-query';

interface EditFinancialRecordDialogProps {
  record: any;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function EditFinancialRecordDialog({ record, open, onOpenChange }: EditFinancialRecordDialogProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [date, setDate] = useState<Date | undefined>(
    record?.date ? new Date(record.date) : new Date()
  );
  
  const [formData, setFormData] = useState({
    type: record?.type || 'income',
    amount: record?.amount?.toString() || '',
    description: record?.description || '',
    category: record?.category || '',
    isRecurring: record?.is_recurring || false,
    recurrenceType: record?.recurrence_type || 'monthly'
  });

  // Update form data when record changes
  useEffect(() => {
    if (record) {
      setFormData({
        type: record.type || 'income',
        amount: record.amount?.toString() || '',
        description: record.description || '',
        category: record.category || '',
        isRecurring: record.is_recurring || false,
        recurrenceType: record.recurrence_type || 'monthly'
      });
      
      setDate(record.date ? new Date(record.date) : new Date());
    }
  }, [record]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleTypeChange = (value: string) => {
    setFormData(prev => ({ ...prev, type: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Basic validation
    if (!formData.amount || !formData.description || !formData.category) {
      toast({
        variant: "destructive",
        title: "Erro de validação",
        description: "Por favor, preencha todos os campos obrigatórios.",
      });
      return;
    }

    try {
      // Get current user session
      const { data: sessionData } = await supabase.auth.getSession();
      
      if (!sessionData.session?.user) {
        toast({
          variant: "destructive",
          title: "Erro de autenticação",
          description: "Você precisa estar logado para editar registros financeiros.",
        });
        return;
      }
      
      // Update record with proper type handling
      const updatedRecord = {
        type: formData.type,
        amount: parseFloat(formData.amount),
        description: formData.description,
        category: formData.category as Tables<"financial_records">["category"],
        date: date?.toISOString().split('T')[0] || new Date().toISOString().split('T')[0],
        is_recurring: formData.isRecurring,
        recurrence_type: formData.isRecurring ? formData.recurrenceType : null,
        user_id: record.user_id
      };

      const { error } = await supabase
        .from('financial_records')
        .update(updatedRecord)
        .eq('id', record.id);
      
      if (error) throw error;

      // Invalidate queries to refresh the data
      queryClient.invalidateQueries({ queryKey: ['financialRecords'] });

      toast({
        title: "Registro atualizado",
        description: "O registro financeiro foi atualizado com sucesso.",
      });

      // Close dialog
      onOpenChange(false);

    } catch (error) {
      console.error('Error updating financial record:', error);
      toast({
        variant: "destructive",
        title: "Erro",
        description: "Falha ao atualizar o registro. Por favor, tente novamente.",
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Editar Registro Financeiro</DialogTitle>
          <DialogDescription>
            Modifique os detalhes do registro financeiro.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label>Tipo</Label>
              <RadioGroup value={formData.type} onValueChange={handleTypeChange} className="flex">
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="income" id="edit-income" />
                  <Label htmlFor="edit-income" className="cursor-pointer">Receita</Label>
                </div>
                <div className="flex items-center space-x-2 ml-4">
                  <RadioGroupItem value="expense" id="edit-expense" />
                  <Label htmlFor="edit-expense" className="cursor-pointer">Despesa</Label>
                </div>
              </RadioGroup>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="amount">Valor (R$)</Label>
              <Input
                id="amount"
                name="amount"
                type="number"
                step="0.01"
                min="0"
                value={formData.amount}
                onChange={handleChange}
                placeholder="0,00"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="description">Descrição</Label>
              <Textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Para que é esta transação?"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="category">Categoria</Label>
              <select
                id="category"
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <option value="" disabled>Selecione uma categoria</option>
                {formData.type === 'income' ? (
                  <>
                    <option value="salary">Salário</option>
                    <option value="freelance">Trabalho Freelance</option>
                    <option value="investments">Investimentos</option>
                    <option value="other_income">Outras Receitas</option>
                  </>
                ) : (
                  <>
                    <option value="rent">Aluguel/Hipoteca</option>
                    <option value="utilities">Serviços Públicos</option>
                    <option value="food">Alimentação</option>
                    <option value="transportation">Transporte</option>
                    <option value="entertainment">Entretenimento</option>
                    <option value="health">Saúde</option>
                    <option value="education">Educação</option>
                    <option value="taxes">Impostos</option>
                    <option value="subscriptions">Assinaturas</option>
                    <option value="other_expense">Outras Despesas</option>
                  </>
                )}
              </select>
            </div>
            <div className="grid gap-2">
              <Label>Data</Label>
              <div className="flex items-center">
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "justify-start text-left font-normal",
                        !date && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {date ? format(date, "PPP") : <span>Selecione uma data</span>}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={date}
                      onSelect={setDate}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Switch
                id="recurring-edit"
                checked={formData.isRecurring}
                onCheckedChange={(checked) => setFormData(prev => ({ ...prev, isRecurring: checked }))}
              />
              <Label htmlFor="recurring-edit" className="cursor-pointer">Esta é uma transação recorrente</Label>
            </div>
            {formData.isRecurring && (
              <div className="grid gap-2">
                <Label htmlFor="recurrenceType">Tipo de Recorrência</Label>
                <select
                  id="recurrenceType"
                  name="recurrenceType"
                  value={formData.recurrenceType}
                  onChange={handleChange}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <option value="daily">Diária</option>
                  <option value="weekly">Semanal</option>
                  <option value="monthly">Mensal</option>
                  <option value="yearly">Anual</option>
                </select>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit">Atualizar Registro</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
