
import { useEffect, useState } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { CONTRACT_FIELDS } from '@/types/contracts';

interface ContractDetailsStepProps {
  formData: any;
  updateFormData: (data: Partial<any>) => void;
  contractType: 'custom' | 'template';
}

export function ContractDetailsStep({ formData, updateFormData, contractType }: ContractDetailsStepProps) {
  const [showPreview, setShowPreview] = useState(false);
  
  // Initialize the contract content if it's empty
  useEffect(() => {
    if (!formData.content) {
      const defaultContent = `<h2>CONTRATO DE PRESTAÇÃO DE SERVIÇOS</h2>
<p>Pelo presente instrumento particular, de um lado:</p>
<p><strong>CONTRATANTE:</strong> {{client.name}}, {{client.document}}, residente à {{client.address}}, e-mail: {{client.email}};</p>
<p><strong>CONTRATADO:</strong> {{business.name}}, {{business.document}}, residente à {{business.address}}, e-mail: {{business.email}};</p>
<p>As partes acima identificadas têm, entre si, justo e acertado o presente Contrato de Prestação de Serviços, que se regerá pelas cláusulas seguintes e pelas condições descritas no presente.</p>
<h3>1. DO OBJETO DO CONTRATO</h3>
<p>O presente contrato tem como OBJETO a prestação do serviço de {{service.name}} pelo CONTRATADO.</p>
<h3>2. DESCRIÇÃO DOS SERVIÇOS</h3>
<p>{{service.description}}</p>
<h3>3. DO PREÇO E DAS CONDIÇÕES DE PAGAMENTO</h3>
<p>Pela prestação dos serviços, objeto deste contrato, o CONTRATANTE pagará ao CONTRATADO a quantia de {{contract.value}}, a ser paga da seguinte forma: {{payment_terms}}.</p>
<h3>4. DO PRAZO</h3>
<p>O presente contrato tem início em {{contract.start_date}} e término previsto para {{contract.end_date}}.</p>
<h3>5. DAS OBRIGAÇÕES DO CONTRATANTE</h3>
<p>a) Fornecer ao CONTRATADO todas as informações necessárias à realização do serviço;</p>
<p>b) Efetuar o pagamento na forma e prazo estabelecidos neste contrato.</p>
<h3>6. DAS OBRIGAÇÕES DO CONTRATADO</h3>
<p>a) Prestar os serviços descritos neste contrato;</p>
<p>b) Responsabilizar-se por todos os custos para execução do serviço.</p>
<h3>7. DA RESCISÃO</h3>
<p>O presente contrato poderá ser rescindido por qualquer uma das partes, mediante notificação expressa com 30 dias de antecedência.</p>
<h3>8. DO FORO</h3>
<p>Para dirimir quaisquer controvérsias oriundas do presente contrato, as partes elegem o foro da comarca do CONTRATADO.</p>
<p>E, por estarem assim justos e contratados, firmam o presente instrumento, em duas vias de igual teor.</p>
<p>Local e data: ______________________, {{date.today}}</p>
<p>____________________________<br>CONTRATANTE</p>
<p>____________________________<br>CONTRATADO</p>`;

      updateFormData({ content: defaultContent });
    }
  }, [formData.content, updateFormData]);

  const insertField = (field: string) => {
    // This would normally interact with a rich text editor
    // For now, just append it to the content
    updateFormData({ content: formData.content + ' ' + field + ' ' });
  };

  // This is a simple mockup of HTML preview
  // In a real application, you'd want to sanitize this HTML
  const renderPreview = () => {
    // Replace dynamic fields with actual values
    let previewContent = formData.content;
    
    // Example replacements (in a real app, you'd pull these from your data)
    previewContent = previewContent
      .replace(/{{client\.name}}/g, 'Nome do Cliente')
      .replace(/{{client\.email}}/g, 'cliente@exemplo.com')
      .replace(/{{client\.phone}}/g, '(11) 99999-9999')
      .replace(/{{client\.address}}/g, 'Rua Exemplo, 123')
      .replace(/{{client\.company}}/g, 'Empresa do Cliente')
      .replace(/{{client\.document}}/g, '123.456.789-00')
      .replace(/{{business\.name}}/g, 'Nome do Negócio')
      .replace(/{{business\.email}}/g, 'contato@negocio.com')
      .replace(/{{business\.document}}/g, '12.345.678/0001-90')
      .replace(/{{service\.name}}/g, 'Nome do Serviço')
      .replace(/{{service\.description}}/g, 'Descrição detalhada do serviço contratado.')
      .replace(/{{service\.price}}/g, 'R$ 1.000,00')
      .replace(/{{contract\.value}}/g, 'R$ ' + formData.value.toFixed(2).replace('.', ','))
      .replace(/{{contract\.start_date}}/g, new Date(formData.start_date).toLocaleDateString('pt-BR'))
      .replace(/{{contract\.end_date}}/g, formData.end_date ? new Date(formData.end_date).toLocaleDateString('pt-BR') : 'Indeterminado')
      .replace(/{{date\.today}}/g, new Date().toLocaleDateString('pt-BR'))
      .replace(/{{payment_terms}}/g, formData.payment_terms);
    
    return <div dangerouslySetInnerHTML={{ __html: previewContent }} />;
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-xl font-semibold mb-4">Detalhes do Contrato</h3>
      </div>
      
      <div className="space-y-4">
        <div>
          <Label htmlFor="contract-title">Título do Contrato</Label>
          <Input
            id="contract-title"
            value={formData.title}
            onChange={(e) => updateFormData({ title: e.target.value })}
            placeholder="Ex: Contrato de Prestação de Serviços"
            className="mt-1.5"
          />
        </div>
        
        <div>
          <div className="flex justify-between items-center mb-2">
            <Label htmlFor="contract-content">Conteúdo do Contrato</Label>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowPreview(!showPreview)}
              >
                {showPreview ? 'Editar' : 'Visualizar'}
              </Button>
            </div>
          </div>
          
          <Tabs defaultValue="editor">
            <TabsList className="w-full">
              <TabsTrigger value="editor" className="flex-1" onClick={() => setShowPreview(false)}>
                Editor
              </TabsTrigger>
              <TabsTrigger value="fields" className="flex-1">
                Campos Dinâmicos
              </TabsTrigger>
              <TabsTrigger value="preview" className="flex-1" onClick={() => setShowPreview(true)}>
                Pré-visualização
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="editor" className="border rounded-md mt-2">
              {/* In a real app, this would be a rich text editor component */}
              <textarea
                className="w-full min-h-[400px] border-0 p-3 focus:outline-none focus:ring-0"
                value={formData.content}
                onChange={(e) => updateFormData({ content: e.target.value })}
              />
            </TabsContent>
            
            <TabsContent value="fields" className="border rounded-md p-4 mt-2">
              <div className="mb-4">
                <h4 className="text-sm font-medium text-muted-foreground mb-2">
                  Clique em um campo para inseri-lo no contrato:
                </h4>
              </div>
              
              <ScrollArea className="h-[350px]">
                <div className="grid grid-cols-2 gap-2">
                  {CONTRACT_FIELDS.map((field) => (
                    <Badge
                      key={field.key}
                      variant="outline"
                      className="cursor-pointer py-1.5 text-sm justify-start"
                      onClick={() => insertField(field.key)}
                    >
                      {field.label}
                      <span className="text-xs ml-1 text-muted-foreground">
                        {field.key}
                      </span>
                    </Badge>
                  ))}
                </div>
              </ScrollArea>
            </TabsContent>
            
            <TabsContent value="preview" className="border rounded-md p-4 mt-2">
              <ScrollArea className="h-[400px]">
                <div className="prose max-w-none">
                  {renderPreview()}
                </div>
              </ScrollArea>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
