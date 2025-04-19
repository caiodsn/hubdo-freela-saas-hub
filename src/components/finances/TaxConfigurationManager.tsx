
import React, { useState } from 'react';
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { PlusIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { useIsMobile } from "@/hooks/use-mobile";

export function TaxConfigurationManager() {
  const { toast } = useToast();
  const isMobile = useIsMobile();
  
  // Em uma implementação real, isso seria substituído por dados reais do Supabase
  const [taxConfigurations, setTaxConfigurations] = useState([
    // Sem valores pré-definidos
  ]);

  const [showForm, setShowForm] = useState(false);
  const [newTax, setNewTax] = useState({
    name: '',
    type: 'percentage', // ou 'fixed'
    value: 0,
    applies_to: 'income', // ou 'profit'
  });

  const handleToggleTax = (id: string) => {
    setTaxConfigurations(prevTaxes => 
      prevTaxes.map(tax => 
        tax.id === id ? { ...tax, is_active: !tax.is_active } : tax
      )
    );
    
    const tax = taxConfigurations.find(t => t.id === id);
    if (tax) {
      toast({
        title: `${tax.name} ${!tax.is_active ? 'ativado' : 'desativado'}`,
        description: `A configuração de imposto foi ${!tax.is_active ? 'ativada' : 'desativada'}.`,
      });
    }
  };

  const handleAddTax = () => {
    // Validação básica
    if (!newTax.name || newTax.value <= 0) {
      toast({
        variant: "destructive",
        title: "Configuração de imposto inválida",
        description: "Por favor, insira um nome e valor válidos.",
      });
      return;
    }

    // Em uma implementação real, isso salvaria no Supabase
    const newId = (Math.random() * 1000).toString();
    setTaxConfigurations([...taxConfigurations, { ...newTax, id: newId, is_active: true }]);
    
    setNewTax({
      name: '',
      type: 'percentage',
      value: 0,
      applies_to: 'income',
    });
    
    setShowForm(false);
    
    toast({
      title: "Configuração de imposto adicionada",
      description: `${newTax.name} foi adicionado às suas configurações de impostos.`,
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center mb-4">
        <Button 
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2"
        >
          <PlusIcon className="h-4 w-4" />
          {showForm ? 'Cancelar' : 'Adicionar Imposto'}
        </Button>
      </div>

      {showForm && (
        <Card className="bg-gray-50">
          <CardContent className="pt-6">
            <form className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label htmlFor="tax-name" className="text-sm font-medium text-gray-700">Nome</label>
                  <input
                    id="tax-name"
                    type="text"
                    value={newTax.name}
                    onChange={(e) => setNewTax({...newTax, name: e.target.value})}
                    className="w-full border border-gray-300 rounded-md px-3 py-2"
                    placeholder="Ex: ISS, IRPF, etc."
                  />
                </div>
                <div className="space-y-2">
                  <label htmlFor="tax-value" className="text-sm font-medium text-gray-700">Valor</label>
                  <div className="flex items-center">
                    <input
                      id="tax-value"
                      type="number"
                      min="0"
                      step="0.01"
                      value={newTax.value}
                      onChange={(e) => setNewTax({...newTax, value: Number(e.target.value)})}
                      className="w-full border border-gray-300 rounded-md px-3 py-2"
                    />
                    <span className="ml-2">{newTax.type === 'percentage' ? '%' : 'R$'}</span>
                  </div>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label htmlFor="tax-type" className="text-sm font-medium text-gray-700">Tipo</label>
                  <select
                    id="tax-type"
                    value={newTax.type}
                    onChange={(e) => setNewTax({...newTax, type: e.target.value as 'percentage' | 'fixed'})}
                    className="w-full border border-gray-300 rounded-md px-3 py-2"
                  >
                    <option value="percentage">Porcentagem</option>
                    <option value="fixed">Valor Fixo</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label htmlFor="tax-applies-to" className="text-sm font-medium text-gray-700">Aplica-se a</label>
                  <select
                    id="tax-applies-to"
                    value={newTax.applies_to}
                    onChange={(e) => setNewTax({...newTax, applies_to: e.target.value as 'income' | 'profit'})}
                    className="w-full border border-gray-300 rounded-md px-3 py-2"
                  >
                    <option value="income">Receita Bruta</option>
                    <option value="profit">Lucro Líquido</option>
                  </select>
                </div>
              </div>
              
              <div className="flex justify-end">
                <Button type="button" onClick={handleAddTax}>
                  Adicionar Configuração de Imposto
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="space-y-2">
        {taxConfigurations.length === 0 ? (
          <div className="text-center p-6 border border-dashed rounded-md border-gray-300">
            <p className="text-gray-500">Nenhuma configuração de imposto ainda.</p>
            <p className="text-sm mt-2">Adicione sua primeira configuração de imposto para começar.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-2">
            {taxConfigurations.map((tax) => (
              <Card key={tax.id} className="overflow-hidden">
                <CardContent className="p-4">
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="font-medium">{tax.name}</h3>
                      <p className="text-sm text-gray-500">
                        {tax.type === 'percentage' ? `${tax.value}% de ${tax.applies_to === 'income' ? 'receita bruta' : 'lucro líquido'}` : 
                        `R$ ${tax.value.toFixed(2)} (fixo)`}
                      </p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="text-sm mr-2">{tax.is_active ? 'Ativo' : 'Inativo'}</span>
                      <Switch checked={tax.is_active} onCheckedChange={() => handleToggleTax(tax.id)} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
