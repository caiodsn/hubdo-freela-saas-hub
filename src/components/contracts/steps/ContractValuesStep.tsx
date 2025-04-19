
import { useState, useEffect } from 'react';
import { DatePicker } from '@/components/ui/date-picker';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';

interface ContractValuesStepProps {
  formData: any;
  updateFormData: (data: Partial<any>) => void;
}

export function ContractValuesStep({ formData, updateFormData }: ContractValuesStepProps) {
  const [startDate, setStartDate] = useState<Date>(
    formData.start_date ? new Date(formData.start_date) : new Date()
  );
  const [endDate, setEndDate] = useState<Date | undefined>(
    formData.end_date ? new Date(formData.end_date) : undefined
  );
  const [hasEndDate, setHasEndDate] = useState<boolean>(!!formData.end_date);
  const [value, setValue] = useState<number>(formData.value || 0);
  const [installments, setInstallments] = useState<number>(formData.installments || 1);

  useEffect(() => {
    // Update the form data when any value changes
    updateFormData({
      start_date: startDate.toISOString(),
      end_date: hasEndDate && endDate ? endDate.toISOString() : undefined,
      value,
      installments
    });
  }, [startDate, endDate, hasEndDate, value, installments, updateFormData]);

  const formatCurrency = (value: number): string => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const handleInstallmentsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value, 10);
    if (isNaN(value) || value < 1) {
      setInstallments(1);
    } else {
      setInstallments(value);
    }
  };

  const handleValueChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const numValue = parseFloat(e.target.value.replace(/[^\d]/g, '')) / 100;
    setValue(isNaN(numValue) ? 0 : numValue);
  };

  const installmentValue = value / installments;

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-xl font-semibold mb-4">Valores e Datas</h3>
        <p className="text-muted-foreground mb-6">
          Defina o valor do contrato, as parcelas e as datas de início e término.
        </p>
      </div>

      <div className="space-y-4">
        <div>
          <Label htmlFor="contract-value">Valor do Contrato</Label>
          <Input
            id="contract-value"
            value={formatCurrency(value)}
            onChange={handleValueChange}
            className="mt-2"
          />
        </div>

        <div>
          <Label htmlFor="installments">Número de Parcelas</Label>
          <Input
            id="installments"
            type="number"
            min="1"
            value={installments}
            onChange={handleInstallmentsChange}
            className="mt-2"
          />
        </div>

        {installments > 1 && (
          <Card>
            <CardContent className="pt-6">
              <p className="text-sm font-medium">
                Valor da Parcela: {formatCurrency(installmentValue)}
              </p>
            </CardContent>
          </Card>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
          <div>
            <Label>Data de Início</Label>
            <div className="mt-2">
              <DatePicker
                date={startDate}
                onSelect={(date) => date && setStartDate(date)}
                className="w-full"
              />
            </div>
          </div>
          
          <div>
            <div className="flex items-center justify-between">
              <Label htmlFor="has-end-date">Data de Término</Label>
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  id="has-end-date"
                  checked={hasEndDate}
                  onChange={(e) => setHasEndDate(e.target.checked)}
                  className="rounded border-gray-300 text-primary focus:ring-primary"
                />
                <span className="text-sm text-muted-foreground">Definir data de término</span>
              </label>
            </div>
            <div className="mt-2">
              <DatePicker
                date={endDate}
                onSelect={(date) => setEndDate(date)}
                className="w-full"
                disabled={!hasEndDate}
                fromDate={startDate}
              />
            </div>
            
            {!hasEndDate && (
              <p className="text-xs text-muted-foreground mt-2">
                O contrato não terá data de término definida (indeterminado).
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
