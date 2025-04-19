
import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { isAdmin, getCurrentUser } from '@/helpers/auth';
import { generatePassword } from '@/utils/passwordUtils';
import { Checkbox } from '@/components/ui/checkbox';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { User } from '@/types';

interface AddUserDialogProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function AddUserDialog({ open, onClose, onSuccess }: AddUserDialogProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState(generatePassword(10));
  const [role, setRole] = useState<'subscriber' | 'admin' | 'limited_access' | 'admin_staff'>(isAdmin() ? 'subscriber' : 'limited_access');
  const [isLoading, setIsLoading] = useState(false);
  const [useGeneratedPassword, setUseGeneratedPassword] = useState(true);
  const { toast } = useToast();
  const currentUser = getCurrentUser();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name || !email || !password) {
      toast({
        title: "Campos obrigatórios",
        description: "Por favor, preencha todos os campos",
        variant: "destructive",
      });
      return;
    }
    
    try {
      setIsLoading(true);
      
      // Create user in Auth
      const { data: authData, error: authError } = await supabase.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { name },
      });
      
      if (authError) throw new Error(authError.message);
      
      if (!authData.user) throw new Error("Erro ao criar usuário");
      
      // The user should be created in app_users by the trigger,
      // but we'll update the role if needed
      if (role !== 'subscriber') {
        // Wait a bit to ensure the trigger has completed
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // Update the role
        const { data: userData, error: userError } = await supabase
          .from('app_users')
          .select('id')
          .eq('auth_id', authData.user.id)
          .single();
          
        if (userError) throw new Error(userError.message);
        
        if (!userData) throw new Error("Erro ao encontrar usuário criado");
        
        const { error: updateError } = await supabase
          .from('app_users')
          .update({ role })
          .eq('id', userData.id);
          
        if (updateError) throw new Error(updateError.message);
        
        // For limited_access users, set the granted_by field
        if (role === 'limited_access' && currentUser) {
          const { error: permError } = await supabase
            .from('user_permissions')
            .insert({
              user_id: userData.id,
              permission: 'login',  // Basic permission to login
              granted_by: currentUser.id,
            });
            
          if (permError) throw new Error(permError.message);
        }
      }
      
      onSuccess();
    } catch (error: any) {
      toast({
        title: "Erro ao criar usuário",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleGeneratePassword = () => {
    setPassword(generatePassword(10));
  };
  
  const availableRoles = isAdmin() 
    ? ['subscriber', 'admin', 'limited_access', 'admin_staff'] as const
    : ['limited_access'] as const;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">Adicionar Novo Usuário</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-6 py-4">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nome</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Nome completo"
                required
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="email">E-mail</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email@exemplo.com"
                required
              />
            </div>
            
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <Label htmlFor="password">Senha</Label>
                <div className="flex items-center gap-2">
                  <Checkbox 
                    id="useGeneratedPassword" 
                    checked={useGeneratedPassword}
                    onCheckedChange={(checked) => {
                      setUseGeneratedPassword(checked as boolean);
                      if (checked) {
                        handleGeneratePassword();
                      } else {
                        setPassword('');
                      }
                    }}
                  />
                  <Label htmlFor="useGeneratedPassword" className="text-xs cursor-pointer">Senha gerada</Label>
                </div>
              </div>
              
              <div className="flex gap-2">
                <Input
                  id="password"
                  type="text"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Senha"
                  required
                  disabled={useGeneratedPassword}
                  className="flex-1"
                />
                {useGeneratedPassword && (
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={handleGeneratePassword}
                    className="shrink-0"
                  >
                    Gerar Nova
                  </Button>
                )}
              </div>
            </div>
            
            {availableRoles.length > 1 && (
              <div className="space-y-2">
                <Label htmlFor="role">Função</Label>
                <Select value={role} onValueChange={(value: 'subscriber' | 'admin' | 'limited_access' | 'admin_staff') => setRole(value)} required>
                  <SelectTrigger id="role" className="w-full">
                    <SelectValue placeholder="Selecione uma função" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableRoles.map((r) => (
                      <SelectItem key={r} value={r}>
                        {r === 'subscriber' && 'Assinante (Acesso Total)'}
                        {r === 'admin' && 'Administrador'}
                        {r === 'limited_access' && 'Acesso Limitado'}
                        {r === 'admin_staff' && 'Equipe Admin'}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>
          
          <DialogFooter>
            <Button variant="outline" type="button" onClick={onClose}>Cancelar</Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? 'Criando...' : 'Criar Usuário'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
