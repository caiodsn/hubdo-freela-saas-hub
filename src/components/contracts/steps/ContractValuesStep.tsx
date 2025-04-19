
import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { DatePicker } from '@/components/ui/date-picker';
import { format, addMonths } from 'date-fns';

interface ContractValuesStepProps {
  formData: any;
  updateFormData: (data: Partial<any>) => void;
}

export function ContractValuesStep({ formData, updateFormData }: ContractValuesStepProps) {
  const [startDate, setStartDate] = useState<Date>(new Date(formData.start_date));
  const [endDate, setEndDate] = useState<Date | undefined>(
    formData.end_date ? new Date(formData.end_date) : undefined
  );

  const handleValueChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Remove non-numeric characters except dots
    let value = e.target.value.replace(/[^\d.]/g, '');
    
    // Ensure only one decimal point
    const parts = value.split('.');
    if (parts.length > 2) {
      value = parts[0] + '.' + parts.slice(1).join('');
    }
    
    updateFormData({ value: value === '' ? 0 : parseFloat(value) });
  };

  const handleStartDateChange = (date: Date | undefined) => {
    if (!date) return;
    
    setStartDate(date);
    updateFormData({ start_date: date.toISOString() });
    
    // If end date exists and is before the new start date, reset it
    if (endDate && endDate < date) {
      setEndDate(undefined);
      updateFormData({ end_date: '' });
    }
  };

  const handleEndDateChange = (date: Date | undefined) => {
    setEndDate(date);
    updateFormData({ end_date: date ? date.toISOString() : '' });
  };

  const setDuration = (months: number) => {
    const newEndDate = addMonths(startDate, months);
    setEndDate(newEndDate);
    updateFormData({ end_date: newEndDate.toISOString() });
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-xl font-semibold mb-4">Valores do Contrato</h3>
      </div>
      
      <div className="space-y-4">
        <div>
          <Label htmlFor="contract-value">Valor do Contrato</Label>
          <div className="relative mt-1.5">
            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
              <span className="text-gray-500">R$</span>
            </div>
            <Input
              id="contract-value"
              type="text"
              className="pl-10"
              value={formData.value || ''}
              onChange={handleValueChange}
              placeholder="0,00"
            />
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="start-date">Data de Início</Label>
            <div className="mt-1.5">
              <DatePicker
                date={startDate}
                onSelect={handleStartDateChange}
                className="w-full"
                placeholder="Data de início"
              />
            </div>
          </div>
          
          <div>
            <Label htmlFor="end-date">Data de Término (opcional)</Label>
            <div className="mt-1.5">
              <DatePicker
                date={endDate}
                onSelect={handleEndDateChange}
                className="w-full"
                disabled={!startDate}
                fromDate={startDate}
                placeholder="Data de término"
              />
            </div>
          </div>
        </div>
        
        <div className="pt-2">
          <Label className="mb-2 block">Duração rápida</Label>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setDuration(1)}
              className="px-3 py-1.5 text-sm bg-gray-100 rounded-md hover:bg-gray-200"
            >
              1 mês
            </button>
            <button
              type="button"
              onClick={() => setDuration(3)}
              className="px-3 py-1.5 text-sm bg-gray-100 rounded-md hover:bg-gray-200"
            >
              3 meses
            </button>
            <button
              type="button"
              onClick={() => setDuration(6)}
              className="px-3 py-1.5 text-sm bg-gray-100 rounded-md hover:bg-gray-200"
            >
              6 meses
            </button>
            <button
              type="button"
              onClick={() => setDuration(12)}
              className="px-3 py-1.5 text-sm bg-gray-100 rounded-md hover:bg-gray-200"
            >
              1 ano
            </button>
          </div>
        </div>
        
        <div className="rounded-md bg-blue-50 p-4 mt-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-blue-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm text-blue-700">
                A data de término é opcional. Se não especificada, o contrato será considerado sem prazo determinado.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
