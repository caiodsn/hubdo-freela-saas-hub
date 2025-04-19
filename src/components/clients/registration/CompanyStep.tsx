
import React, { useState } from 'react';
import { useFormContext } from 'react-hook-form';
import { FormField, FormItem, FormLabel, FormControl, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Plus, X } from 'lucide-react';
import { formatCNPJ } from '@/utils/maskUtils';

export const CompanyStep: React.FC = () => {
  const { register, setValue, watch } = useFormContext();
  
  // Watch CNPJ value to format it
  const cnpjValue = watch('cnpj');
  const socialNetworks = watch('social_networks') || {};
  
  const [networkName, setNetworkName] = useState('');
  const [networkValue, setNetworkValue] = useState('');
  
  // Format CNPJ on change
  const handleCNPJChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formattedValue = formatCNPJ(e.target.value);
    setValue('cnpj', formattedValue);
  };
  
  // Add social network
  const addSocialNetwork = () => {
    if (networkName && networkValue) {
      const updatedNetworks = {
        ...socialNetworks,
        [networkName]: networkValue
      };
      
      setValue('social_networks', updatedNetworks);
      setNetworkName('');
      setNetworkValue('');
    }
  };
  
  // Remove social network
  const removeSocialNetwork = (key: string) => {
    const updatedNetworks = { ...socialNetworks };
    delete updatedNetworks[key];
    setValue('social_networks', updatedNetworks);
  };
  
  return (
    <div className="space-y-4">
      <FormField
        name="company_name"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Nome Jurídico <span className="text-red-500">*</span></FormLabel>
            <FormControl>
              <Input 
                placeholder="Nome Jurídico da Empresa"
                {...field}
                {...register('company_name')}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      
      <FormField
        name="trading_name"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Nome Fantasia <span className="text-red-500">*</span></FormLabel>
            <FormControl>
              <Input 
                placeholder="Nome Fantasia da Empresa"
                {...field}
                {...register('trading_name')}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      
      <FormField
        name="cnpj"
        render={({ field }) => (
          <FormItem>
            <FormLabel>CNPJ <span className="text-red-500">*</span></FormLabel>
            <FormControl>
              <Input 
                placeholder="00.000.000/0000-00"
                value={cnpjValue || ''}
                onChange={handleCNPJChange}
                maxLength={18}
                {...register('cnpj')}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      
      <FormField
        name="decision_maker_name"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Tomador de Decisão</FormLabel>
            <FormControl>
              <Input 
                placeholder="Nome do tomador de decisão"
                {...field}
                {...register('decision_maker_name')}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      
      <FormField
        name="address"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Endereço</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Rua, número, complemento"
                {...field}
                {...register('address')}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      
      <div className="grid grid-cols-2 gap-4">
        <FormField
          name="city"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Cidade</FormLabel>
              <FormControl>
                <Input 
                  placeholder="Cidade"
                  {...field}
                  {...register('city')}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <FormField
          name="state"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Estado</FormLabel>
              <FormControl>
                <Input 
                  placeholder="Estado"
                  {...field}
                  {...register('state')}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <FormField
          name="zip"
          render={({ field }) => (
            <FormItem>
              <FormLabel>CEP</FormLabel>
              <FormControl>
                <Input 
                  placeholder="CEP"
                  {...field}
                  {...register('zip')}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>
      
      <div className="space-y-4 pt-2">
        <h3 className="font-medium">Redes Sociais</h3>
        
        <div className="grid grid-cols-[1fr_2fr_auto] gap-2">
          <Input 
            placeholder="Nome da rede"
            value={networkName}
            onChange={(e) => setNetworkName(e.target.value)}
          />
          <Input 
            placeholder="Link ou username"
            value={networkValue}
            onChange={(e) => setNetworkValue(e.target.value)}
          />
          <Button type="button" onClick={addSocialNetwork}>
            <Plus className="h-4 w-4" />
          </Button>
        </div>
        
        {Object.entries(socialNetworks).length > 0 && (
          <div className="border rounded-md p-3 mt-2 space-y-2">
            {Object.entries(socialNetworks).map(([name, value]) => (
              <div key={name} className="flex justify-between items-center bg-muted/30 p-2 rounded-md">
                <div>
                  <span className="font-medium">{name}:</span> {value as string}
                </div>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => removeSocialNetwork(name)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
