
import { useState } from "react";
import { UseFormReturn, useFieldArray } from "react-hook-form";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Plus, Trash } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

interface Step3ServicesInfoProps {
  form: UseFormReturn<any>;
}

export function Step3ServicesInfo({ form }: Step3ServicesInfoProps) {
  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "items"
  });

  const [showServiceSelection, setShowServiceSelection] = useState(false);
  const [selectedServiceId, setSelectedServiceId] = useState<string | null>(null);

  const { data: services } = useQuery({
    queryKey: ["services"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("services")
        .select("*");
      
      if (error) throw error;
      return data;
    },
  });

  const handleAddItem = () => {
    append({
      name: "",
      description: "",
      quantity: 1,
      price: 0,
      total: 0
    });
  };

  const handleAddServiceItem = () => {
    if (selectedServiceId && services) {
      const service = services.find(s => s.id === selectedServiceId);
      if (service) {
        append({
          name: service.name,
          description: service.description || "",
          quantity: 1,
          price: service.price,
          total: service.price,
          service_id: service.id
        });
        setShowServiceSelection(false);
        setSelectedServiceId(null);
      }
    }
  };

  const updateItemTotal = (index: number) => {
    const items = form.getValues("items");
    const quantity = Number(items[index].quantity);
    const price = Number(items[index].price);
    const total = quantity * price;
    
    form.setValue(`items.${index}.total`, total);
  };

  const totalValue = fields.reduce((sum, _, index) => {
    const item = form.getValues(`items.${index}`);
    return sum + (item.total || 0);
  }, 0);

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium mb-2">Serviços e Valores</h3>
        <p className="text-sm text-muted-foreground">
          Adicione os serviços e produtos que compõem esta proposta.
        </p>
      </div>

      <div className="space-y-4">
        {fields.map((field, index) => (
          <Card key={field.id}>
            <CardContent className="pt-4">
              <div className="flex items-center justify-between mb-4">
                <h4 className="font-medium">Item {index + 1}</h4>
                <Button 
                  variant="ghost" 
                  size="sm"
                  type="button"
                  onClick={() => remove(index)}
                >
                  <Trash className="h-4 w-4 text-destructive" />
                </Button>
              </div>
              
              <Form {...form}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name={`items.${index}.name`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Nome *</FormLabel>
                        <FormControl>
                          <Input placeholder="Nome do serviço ou produto" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <div className="grid grid-cols-3 gap-2">
                    <FormField
                      control={form.control}
                      name={`items.${index}.quantity`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Qtd *</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              min="1" 
                              step="1"
                              {...field}
                              value={field.value || 1}
                              onChange={(e) => {
                                field.onChange(Number(e.target.value));
                                setTimeout(() => updateItemTotal(index), 10);
                              }}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name={`items.${index}.price`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Preço *</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              min="0" 
                              step="0.01"
                              {...field}
                              value={field.value || 0}
                              onChange={(e) => {
                                field.onChange(Number(e.target.value));
                                setTimeout(() => updateItemTotal(index), 10);
                              }}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name={`items.${index}.total`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Total</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              readOnly 
                              {...field}
                              value={field.value || 0}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>
                
                <FormField
                  control={form.control}
                  name={`items.${index}.description`}
                  render={({ field }) => (
                    <FormItem className="mt-2">
                      <FormLabel>Descrição</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Descrição detalhada do serviço ou produto" 
                          {...field}
                          value={field.value || ""}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </Form>
            </CardContent>
          </Card>
        ))}

        {showServiceSelection ? (
          <Card>
            <CardContent className="pt-4">
              <h4 className="font-medium mb-2">Adicionar Serviço Existente</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Select 
                  value={selectedServiceId || ""} 
                  onValueChange={setSelectedServiceId}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione um serviço" />
                  </SelectTrigger>
                  <SelectContent>
                    {services?.map((service) => (
                      <SelectItem key={service.id} value={service.id}>
                        {service.name} - {new Intl.NumberFormat("pt-BR", {
                          style: "currency",
                          currency: "BRL",
                        }).format(service.price)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <div className="flex justify-end space-x-2">
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={() => setShowServiceSelection(false)}
                  >
                    Cancelar
                  </Button>
                  <Button 
                    type="button" 
                    disabled={!selectedServiceId}
                    onClick={handleAddServiceItem}
                  >
                    Adicionar
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="flex space-x-2">
            <Button type="button" variant="outline" onClick={handleAddItem}>
              <Plus className="h-4 w-4 mr-2" />
              Adicionar Item Personalizado
            </Button>
            <Button type="button" variant="outline" onClick={() => setShowServiceSelection(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Adicionar Serviço Existente
            </Button>
          </div>
        )}

        <div className="mt-6 p-4 border rounded-md bg-muted/30">
          <div className="flex justify-between items-center">
            <h4 className="font-medium">Valor Total da Proposta:</h4>
            <p className="font-bold text-lg">
              {new Intl.NumberFormat("pt-BR", {
                style: "currency",
                currency: "BRL",
              }).format(totalValue)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
