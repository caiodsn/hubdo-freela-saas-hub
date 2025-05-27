
import React, { useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useQueryClient } from '@tanstack/react-query';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';

interface ClientFormDialogProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function ClientFormDialog({ open, onClose, onSuccess }: ClientFormDialogProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [clientType, setClientType] = useState<'individual' | 'business'>('individual');
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    // Individual fields
    first_name: '',
    last_name: '',
    cpf: '',
    // Business fields
    company_name: '',
    trading_name: '',
    cnpj: '',
    partner_name: '',
    partner_cpf: '',
    decision_maker_name: '',
    // Common fields
    email: '',
    phone: '',
    address: '',
    website: '',
    instagram: '',
    facebook: '',
    tiktok: ''
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      
      if (sessionError || !session?.user?.id) {
        toast({
          variant: "destructive",
          title: "Erro de autenticação",
          description: "Você precisa estar logado para adicionar clientes.",
        });
        return;
      }

      // Validation
      if (!formData.email) {
        toast({
          variant: "destructive",
          title: "Email obrigatório",
          description: "O email é obrigatório para todos os tipos de cliente.",
        });
        return;
      }

      if (clientType === 'individual' && (!formData.first_name || !formData.last_name)) {
        toast({
          variant: "destructive",
          title: "Nome obrigatório",
          description: "Nome e sobrenome são obrigatórios para pessoa física.",
        });
        return;
      }

      if (clientType === 'business' && !formData.company_name) {
        toast({
          variant: "destructive",
          title: "Nome da empresa obrigatório",
          description: "O nome da empresa é obrigatório para pessoa jurídica.",
        });
        return;
      }

      const clientData = {
        type: clientType,
        email: formData.email,
        phone: formData.phone || null,
        address: formData.address || null,
        website: formData.website || null,
        instagram: formData.instagram || null,
        facebook: formData.facebook || null,
        tiktok: formData.tiktok || null,
        user_id: session.user.id,
        // Individual specific fields
        ...(clientType === 'individual' && {
          first_name: formData.first_name,
          last_name: formData.last_name,
          cpf: formData.cpf || null,
        }),
        // Business specific fields
        ...(clientType === 'business' && {
          company_name: formData.company_name,
          trading_name: formData.trading_name || null,
          cnpj: formData.cnpj || null,
          partner_name: formData.partner_name || null,
          partner_cpf: formData.partner_cpf || null,
          decision_maker_name: formData.decision_maker_name || null,
        })
      };

      const { error } = await supabase
        .from('clients')
        .insert(clientData);
      
      if (error) throw error;

      // Invalidate clients query to refresh the list
      await queryClient.invalidateQueries({ queryKey: ['clients'] });

      toast({
        title: "Cliente adicionado",
        description: "O cliente foi adicionado com sucesso",
      });

      // Reset form
      setFormData({
        first_name: '',
        last_name: '',
        cpf: '',
        company_name: '',
        trading_name: '',
        cnpj: '',
        partner_name: '',
        partner_cpf: '',
        decision_maker_name: '',
        email: '',
        phone: '',
        address: '',
        website: '',
        instagram: '',
        facebook: '',
        tiktok: ''
      });
      setClientType('individual');
      
      onSuccess();
    } catch (error: any) {
      console.error('Error adding client:', error);
      toast({
        variant: "destructive",
        title: "Erro ao adicionar cliente",
        description: error.message || "Não foi possível adicionar o cliente. Tente novamente.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Adicionar Novo Cliente</DialogTitle>
          <DialogDescription>
            Preencha as informações do cliente. Campos marcados com * são obrigatórios.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-3">
            <Label>Tipo de Cliente</Label>
            <RadioGroup 
              value={clientType} 
              onValueChange={(value: 'individual' | 'business') => setClientType(value)}
              className="flex flex-row space-x-6"
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="individual" id="individual" />
                <Label htmlFor="individual">Pessoa Física</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="business" id="business" />
                <Label htmlFor="business">Pessoa Jurídica</Label>
              </div>
            </RadioGroup>
          </div>

          {clientType === 'individual' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="first_name">Nome *</Label>
                <Input
                  id="first_name"
                  name="first_name"
                  value={formData.first_name}
                  onChange={handleInputChange}
                  placeholder="João"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="last_name">Sobrenome *</Label>
                <Input
                  id="last_name"
                  name="last_name"
                  value={formData.last_name}
                  onChange={handleInputChange}
                  placeholder="Silva"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="cpf">CPF</Label>
                <Input
                  id="cpf"
                  name="cpf"
                  value={formData.cpf}
                  onChange={handleInputChange}
                  placeholder="000.000.000-00"
                />
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="company_name">Razão Social *</Label>
                <Input
                  id="company_name"
                  name="company_name"
                  value={formData.company_name}
                  onChange={handleInputChange}
                  placeholder="Empresa LTDA"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="trading_name">Nome Fantasia</Label>
                <Input
                  id="trading_name"
                  name="trading_name"
                  value={formData.trading_name}
                  onChange={handleInputChange}
                  placeholder="Nome Fantasia"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="cnpj">CNPJ</Label>
                <Input
                  id="cnpj"
                  name="cnpj"
                  value={formData.cnpj}
                  onChange={handleInputChange}
                  placeholder="00.000.000/0000-00"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="partner_name">Nome do Sócio</Label>
                <Input
                  id="partner_name"
                  name="partner_name"
                  value={formData.partner_name}
                  onChange={handleInputChange}
                  placeholder="Nome do Sócio"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="partner_cpf">CPF do Sócio</Label>
                <Input
                  id="partner_cpf"
                  name="partner_cpf"
                  value={formData.partner_cpf}
                  onChange={handleInputChange}
                  placeholder="000.000.000-00"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="decision_maker_name">Responsável por Decisões</Label>
                <Input
                  id="decision_maker_name"
                  name="decision_maker_name"
                  value={formData.decision_maker_name}
                  onChange={handleInputChange}
                  placeholder="Nome do Responsável"
                />
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email *</Label>
              <Input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleInputChange}
                placeholder="cliente@email.com"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Telefone</Label>
              <Input
                id="phone"
                name="phone"
                value={formData.phone}
                onChange={handleInputChange}
                placeholder="(11) 99999-9999"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="address">Endereço</Label>
            <Textarea
              id="address"
              name="address"
              value={formData.address}
              onChange={handleInputChange}
              placeholder="Rua, número, bairro, cidade, estado"
              rows={2}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="website">Website</Label>
              <Input
                id="website"
                name="website"
                value={formData.website}
                onChange={handleInputChange}
                placeholder="https://website.com"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="instagram">Instagram</Label>
              <Input
                id="instagram"
                name="instagram"
                value={formData.instagram}
                onChange={handleInputChange}
                placeholder="@usuario"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="facebook">Facebook</Label>
              <Input
                id="facebook"
                name="facebook"
                value={formData.facebook}
                onChange={handleInputChange}
                placeholder="facebook.com/usuario"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="tiktok">TikTok</Label>
              <Input
                id="tiktok"
                name="tiktok"
                value={formData.tiktok}
                onChange={handleInputChange}
                placeholder="@usuario"
              />
            </div>
          </div>

          <div className="flex justify-end space-x-2 pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Adicionando...' : 'Adicionar Cliente'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
