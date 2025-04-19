
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { 
  CreditCard,
  Banknote,
  Landmark,
  Check,
  Wallet
} from 'lucide-react';

interface PaymentDetailsStepProps {
  formData: any;
  updateFormData: (data: Partial<any>) => void;
}

export function PaymentDetailsStep({ formData, updateFormData }: PaymentDetailsStepProps) {
  const paymentMethods = [
    { id: 'pix', name: 'PIX', icon: Check },
    { id: 'credit_card', name: 'Cartão de Crédito', icon: CreditCard },
    { id: 'bank_transfer', name: 'Transferência Bancária', icon: Landmark },
    { id: 'cash', name: 'Dinheiro', icon: Banknote },
    { id: 'other', name: 'Outro', icon: Wallet }
  ];

  const installmentOptions = [1, 2, 3, 4, 5, 6, 12];

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-xl font-semibold mb-4">Condições de Pagamento</h3>
      </div>
      
      <div className="space-y-6">
        <div>
          <Label className="mb-3 block">Método de Pagamento</Label>
          <RadioGroup 
            value={formData.payment_method} 
            onValueChange={(value) => updateFormData({ payment_method: value })}
            className="grid grid-cols-2 gap-3"
          >
            {paymentMethods.map((method) => (
              <Card
                key={method.id}
                className={`border transition-colors ${formData.payment_method === method.id ? 'border-primary bg-primary/5' : ''}`}
              >
                <CardContent className="flex items-center p-3">
                  <RadioGroupItem
                    value={method.id}
                    id={`payment-method-${method.id}`}
                    className="mr-3"
                  />
                  <Label htmlFor={`payment-method-${method.id}`} className="flex-1 cursor-pointer">
                    <div className="flex items-center">
                      <method.icon className="mr-2 h-4 w-4" />
                      <span>{method.name}</span>
                    </div>
                  </Label>
                </CardContent>
              </Card>
            ))}
          </RadioGroup>
        </div>
        
        <div>
          <Label htmlFor="installments">Número de Parcelas</Label>
          <div className="grid grid-cols-7 gap-2 mt-1.5">
            {installmentOptions.map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => updateFormData({ installments: num })}
                className={`py-2 px-3 rounded-md text-center transition-colors ${
                  formData.installments === num
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-gray-100 hover:bg-gray-200'
                }`}
              >
                {num}x
              </button>
            ))}
          </div>
        </div>
        
        <div>
          <Label htmlFor="payment-terms">Termos de Pagamento</Label>
          <Textarea
            id="payment-terms"
            value={formData.payment_terms}
            onChange={(e) => updateFormData({ payment_terms: e.target.value })}
            placeholder="Ex: Pagamento em 3x no cartão, sendo a primeira parcela no ato da assinatura do contrato."
            className="min-h-[100px] mt-1.5"
          />
        </div>
      </div>
    </div>
  );
}
