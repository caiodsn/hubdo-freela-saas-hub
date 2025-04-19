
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
import { UserWithPermissions } from '@/pages/users/UsersManagementPage';
import { User } from '@/types';

interface EditUserDialogProps {
  open: boolean;
  user: UserWithPermissions;
  onClose: () => void;
  onSuccess: () => void;
}

export function EditUserDialog({ open, user, onClose, onSuccess }: EditUserDialogProps) {
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'subscriber' | 'admin' | 'limited_access' | 'admin_staff'>(user.role);
  const [isLoading, setIsLoading] = useState(false);
  const [changePassword, setChangePassword] = useState(false);
  const [useGeneratedPassword, setUseGeneratedPassword] = useState(true);
  const { toast } = useToast();
  const currentUser = getCurrentUser();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name || !email) {
      toast({
        title: "Campos obrigatórios",
        description: "Por favor, preencha todos os campos obrigatórios",
        variant: "destructive",
      });
      return;
    }
    
    if (changePassword && !password) {
      toast({
        title: "Senha obrigatória",
        description: "Por favor, informe uma senha para o usuário",
        variant: "destructive",
      });
      return;
    }
    
    try {
      setIsLoading(true);
      
      // Update user in auth if email changed
      if (email !== user.email) {
        const { error: authUpdateError } = await supabase.auth.admin.updateUserById(
          user.auth_id,
          { email }
        );
        
        if (authUpdateError) throw new Error(authUpdateError.message);
      }
      
      // Update password if requested
      if (changePassword && password) {
        const { error: passwordError } = await supabase.auth.admin.updateUserById(
          user.auth_id,
          { password }
        );
        
        if (passwordError) throw new Error(passwordError.message);
      }
      
      // Update user in app_users
      const { error: updateError } = await supabase
        .from('app_users')
        .update({
          name,
          email,
          role,
        })
        .eq('id', user.id);
        
      if (updateError) throw new Error(updateError.message);
      
      // Check if role changed from/to limited_access and handle permissions accordingly
      if (user.role !== role) {
        if (role === 'limited_access' && currentUser) {
          // Add basic login permission for newly converted limited_access user
          const { error: permError } = await supabase
            .from('user_permissions')
            .insert({
              user_id: user.id,
              permission: 'login',
              granted_by: currentUser.id,
            });
            
          if (permError && !permError.message.includes('duplicate')) {
            throw new Error(permError.message);
          }
        } else if (user.role === 'limited_access') {
          // Remove all permissions if user is no longer limited_access
          const { error: deletePermError } = await supabase
            .from('user_permissions')
            .delete()
            .eq('user_id', user.id);
            
          if (deletePermError) throw new Error(deletePermError.message);
        }
      }
      
      onSuccess();
    } catch (error: any) {
      toast({
        title: "Erro ao atualizar usuário",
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
          <DialogTitle className="text-xl font-semibold">Editar Usuário</DialogTitle>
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
              <div className="flex items-center gap-2">
                <Checkbox 
                  id="changePassword" 
                  checked={changePassword}
                  onCheckedChange={(checked) => {
                    setChangePassword(checked as boolean);
                    if (checked && useGeneratedPassword) {
                      handleGeneratePassword();
                    } else {
                      setPassword('');
                    }
                  }}
                />
                <Label htmlFor="changePassword" className="cursor-pointer">Alterar senha</Label>
              </div>
              
              {changePassword && (
                <>
                  <div className="flex justify-between items-center mt-4">
                    <Label htmlFor="password">Nova Senha</Label>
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
                      placeholder="Nova senha"
                      className="flex-1"
                      disabled={useGeneratedPassword}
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
                </>
              )}
            </div>
            
            {availableRoles.length > 1 && (
              <div className="space-y-2">
                <Label htmlFor="role">Função</Label>
                <Select 
                  value={role} 
                  onValueChange={(value: 'subscriber' | 'admin' | 'limited_access' | 'admin_staff') => setRole(value)} 
                  required
                >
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
              {isLoading ? 'Salvando...' : 'Salvar Alterações'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
