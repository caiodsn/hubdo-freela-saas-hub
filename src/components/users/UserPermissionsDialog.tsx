
import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { CheckIcon, MinusIcon } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { getCurrentUser } from '@/helpers/auth';
import { UserWithPermissions } from '@/pages/users/UsersManagementPage';
import { Checkbox } from '@/components/ui/checkbox';

interface UserPermissionsDialogProps {
  open: boolean;
  user: UserWithPermissions;
  onClose: () => void;
  onSuccess: () => void;
}

type Permission = {
  id: string;
  name: string;
  description: string;
  checked: boolean;
  permKey: string; // Added permKey to the Permission type
};

// These permissions would ideally come from the database or a configuration
const AVAILABLE_PERMISSIONS: { [key: string]: { name: string, description: string } } = {
  'login': { name: 'Login', description: 'Permite o acesso ao sistema' },
  'clients': { name: 'Clientes', description: 'Acesso à seção de clientes' },
  'services': { name: 'Serviços', description: 'Acesso à seção de serviços' },
  'contracts': { name: 'Contratos', description: 'Acesso à seção de contratos' },
  'proposals': { name: 'Propostas', description: 'Acesso à seção de propostas' },
  'finances': { name: 'Finanças', description: 'Acesso à seção de finanças' },
  'business_data': { name: 'Dados de Negócio', description: 'Acesso à seção de dados de negócio' },
  'users': { name: 'Usuários', description: 'Acesso à seção de usuários' }
};

// For admin staff, we use these permissions
const ADMIN_PERMISSIONS: { [key: string]: { name: string, description: string } } = {
  'manage_subscribers': { name: 'Gerenciar Assinantes', description: 'Permite gerenciar usuários assinantes' },
  'manage_plans': { name: 'Gerenciar Planos', description: 'Permite gerenciar planos de assinatura' },
  'manage_settings': { name: 'Gerenciar Configurações', description: 'Permite gerenciar configurações do sistema' },
  'view_reports': { name: 'Visualizar Relatórios', description: 'Permite visualizar relatórios administrativos' },
};

export function UserPermissionsDialog({ open, user, onClose, onSuccess }: UserPermissionsDialogProps) {
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const { toast } = useToast();
  const currentUser = getCurrentUser();
  const isAdminStaff = user.role === 'admin_staff';
  
  useEffect(() => {
    if (open) {
      loadPermissions();
    }
  }, [open, user.id]);
  
  const loadPermissions = async () => {
    try {
      setIsLoading(true);
      
      // Define which permissions table to use based on user role
      const permissionsTable = isAdminStaff ? 'admin_permissions' : 'user_permissions';
      
      // Get current permissions
      const { data, error } = await supabase
        .from(permissionsTable)
        .select('id, permission')
        .eq('user_id', user.id);
        
      if (error) throw new Error(error.message);
      
      // Map available permissions with checked status
      const permsList = Object.entries(isAdminStaff ? ADMIN_PERMISSIONS : AVAILABLE_PERMISSIONS).map(([key, value]) => {
        const existingPerm = data?.find(p => p.permission === key);
        return {
          id: existingPerm?.id || '',
          name: value.name,
          permKey: key,
          description: value.description,
          checked: !!existingPerm
        };
      });
      
      setPermissions(permsList);
    } catch (error: any) {
      toast({
        title: "Erro ao carregar permissões",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleTogglePermission = (index: number) => {
    setPermissions(prev => {
      const updated = [...prev];
      updated[index] = { ...updated[index], checked: !updated[index].checked };
      return updated;
    });
  };
  
  const handleSave = async () => {
    if (!currentUser) {
      toast({
        title: "Erro",
        description: "Usuário não autenticado",
        variant: "destructive",
      });
      return;
    }
    
    try {
      setIsSaving(true);
      
      // Define which permissions table to use based on user role
      const permissionsTable = isAdminStaff ? 'admin_permissions' : 'user_permissions';
      
      // Collect permissions to add and remove
      const toAdd = permissions
        .filter(p => p.checked && !p.id)
        .map(p => ({
          user_id: user.id,
          permission: p.permKey,
          granted_by: currentUser.id
        }));
        
      const toRemove = permissions
        .filter(p => !p.checked && p.id)
        .map(p => p.id);
      
      // Add new permissions
      if (toAdd.length > 0) {
        const { error: addError } = await supabase
          .from(permissionsTable)
          .insert(toAdd);
          
        if (addError) throw new Error(addError.message);
      }
      
      // Remove revoked permissions
      if (toRemove.length > 0) {
        const { error: removeError } = await supabase
          .from(permissionsTable)
          .delete()
          .in('id', toRemove);
          
        if (removeError) throw new Error(removeError.message);
      }
      
      onSuccess();
    } catch (error: any) {
      toast({
        title: "Erro ao salvar permissões",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">
            Gerenciar Permissões - {user.name}
          </DialogTitle>
        </DialogHeader>
        
        <div className="py-4">
          <p className="text-sm text-gray-600 mb-4">
            {isAdminStaff 
              ? 'Configure quais ações este membro da equipe administrativa pode realizar.'
              : 'Configure quais seções do sistema este usuário de acesso limitado pode acessar.'}
          </p>
          
          {isLoading ? (
            <div className="space-y-2">
              <div className="h-10 bg-gray-100 animate-pulse rounded"></div>
              <div className="h-10 bg-gray-100 animate-pulse rounded"></div>
              <div className="h-10 bg-gray-100 animate-pulse rounded"></div>
            </div>
          ) : (
            <div className="space-y-4">
              {permissions.map((permission, index) => (
                <div key={index} className="flex items-start space-x-3 p-2 rounded hover:bg-gray-50">
                  <Checkbox 
                    id={`perm-${index}`}
                    checked={permission.checked}
                    onCheckedChange={() => handleTogglePermission(index)}
                    className="mt-1"
                  />
                  <div className="space-y-1">
                    <Label 
                      htmlFor={`perm-${index}`}
                      className="font-medium cursor-pointer"
                    >
                      {permission.name}
                    </Label>
                    <p className="text-xs text-gray-500">{permission.description}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        
        <DialogFooter>
          <Button variant="outline" type="button" onClick={onClose}>Cancelar</Button>
          <Button 
            type="button" 
            onClick={handleSave}
            disabled={isLoading || isSaving}
          >
            {isSaving ? 'Salvando...' : 'Salvar Permissões'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
