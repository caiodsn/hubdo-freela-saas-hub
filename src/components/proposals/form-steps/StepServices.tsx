
import { useState } from "react";
import { UseFormReturn, useFieldArray } from "react-hook-form";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Trash2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { formatCurrency } from "@/lib/utils";

interface StepServicesProps {
  form: UseFormReturn<any>;
}

export function StepServices({ form }: StepServicesProps) {
  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "items"
  });

  const [showServiceSelector, setShowServiceSelector] = useState(false);
  const [selectedServiceId, setSelectedServiceId] = useState<string>("");

  const { data: services } = useQuery({
    queryKey: ["services"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("services")
        .select("*")
        .order("name");
      
      if (error) throw error;
      return data;
    },
  });

  const addCustomService = () => {
    append({
      name: "",
      description: "",
      quantity: 1,
      price: 0,
      total: 0
    });
  };

  const addExistingService = () => {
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
        setSelectedServiceId("");
        setShowServiceSelector(false);
      }
    }
  };

  const updateItemTotal = (index: number) => {
    const items = form.getValues("items");
    const quantity = Number(items[index].quantity) || 0;
    const price = Number(items[index].price) || 0;
    const total = quantity * price;
    
    form.setValue(`items.${index}.total`, total);
  };

  const totalValue = fields.reduce((sum, _, index) => {
    const item = form.getValues(`items.${index}`);
    return sum + (Number(item.total) || 0);
  }, 0);

  return (
    <Form {...form}>
      <div className="space-y-6">
        <div>
          <h3 className="text-lg font-medium mb-2">Serviços da Proposta</h3>
          <p className="text-sm text-muted-foreground mb-4">
            Adicione os serviços que fazem parte desta proposta.
          </p>
        </div>

        {/* Lista de Serviços */}
        <div className="space-y-4">
          {fields.map((field, index) => (
            <Card key={field.id}>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">Serviço {index + 1}</CardTitle>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => remove(index)}
                    className="text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name={`items.${index}.name`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Nome do Serviço *</FormLabel>
                        <FormControl>
                          <Input placeholder="Ex: Desenvolvimento Website" {...field} />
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
                          <FormLabel>Qtd</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              min="1"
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
                          <FormLabel>Preço</FormLabel>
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
                              className="bg-gray-50"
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
                    <FormItem>
                      <FormLabel>Descrição</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Descrição detalhada do serviço"
                          {...field}
                          value={field.value || ""}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Adicionar Serviços */}
        {showServiceSelector ? (
          <Card>
            <CardContent className="pt-6">
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium">Selecionar Serviço Existente</label>
                  <Select value={selectedServiceId} onValueChange={setSelectedServiceId}>
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Escolha um serviço..." />
                    </SelectTrigger>
                    <SelectContent>
                      {services?.map((service) => (
                        <SelectItem key={service.id} value={service.id}>
                          {service.name} - {formatCurrency(service.price)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    onClick={addExistingService}
                    disabled={!selectedServiceId}
                  >
                    Adicionar Serviço
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowServiceSelector(false)}
                  >
                    Cancelar
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={addCustomService}>
              <Plus className="h-4 w-4 mr-2" />
              Adicionar Serviço Personalizado
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowServiceSelector(true)}
            >
              <Plus className="h-4 w-4 mr-2" />
              Adicionar Serviço Existente
            </Button>
          </div>
        )}

        {/* Total */}
        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="pt-6">
            <div className="flex justify-between items-center">
              <span className="text-lg font-medium">Valor Total da Proposta:</span>
              <span className="text-2xl font-bold text-blue-600">
                {formatCurrency(totalValue)}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>
    </Form>
  );
}
