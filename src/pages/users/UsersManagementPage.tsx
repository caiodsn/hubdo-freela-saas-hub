
import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Plus, Trash2, Edit, Shield, CheckCircle2, XCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { AddUserDialog } from '@/components/users/AddUserDialog';
import { EditUserDialog } from '@/components/users/EditUserDialog';
import { DeleteUserDialog } from '@/components/users/DeleteUserDialog';
import { UserPermissionsDialog } from '@/components/users/UserPermissionsDialog';
import { isAdmin, isSubscriber, getCurrentUser } from '@/helpers/auth';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { User } from '@/types';

export interface UserWithPermissions {
  id: string;
  auth_id: string;
  name: string;
  email: string;
  role: 'subscriber' | 'admin' | 'limited_access' | 'admin_staff';
  created_at: string;
  updated_at: string;
  permissions?: string[];
}

export default function UsersManagementPage() {
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [permissionsDialogOpen, setPermissionsDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserWithPermissions | null>(null);
  
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const currentUser = getCurrentUser();
  
  const { data: users, isLoading, error } = useQuery({
    queryKey: ['users'],
    queryFn: async () => {
      let query;
      
      if (isAdmin()) {
        // Admin can see all users
        query = supabase.from('app_users').select('*');
      } else if (isSubscriber()) {
        // Subscribers can only see their own limited_access users
        query = supabase.from('app_users')
          .select('*')
          .eq('role', 'limited_access');
      } else {
        // Other roles can't see any users
        return [];
      }
      
      const { data, error } = await query;
      if (error) throw error;
      
      // For each limited_access user, fetch their permissions
      const usersWithPermissions = await Promise.all(
        data.map(async (user) => {
          if (user.role === 'limited_access') {
            const { data: permissions } = await supabase
              .from('user_permissions')
              .select('permission')
              .eq('user_id', user.id);
              
            return {
              ...user,
              permissions: permissions?.map(p => p.permission) || []
            };
          }
          return user;
        })
      );
      
      return usersWithPermissions as UserWithPermissions[];
    }
  });

  const handleAddSuccess = () => {
    queryClient.invalidateQueries({ queryKey: ['users'] });
    setAddDialogOpen(false);
    toast({
      title: "Usuário adicionado",
      description: "O usuário foi adicionado com sucesso",
    });
  };

  const handleEditSuccess = () => {
    queryClient.invalidateQueries({ queryKey: ['users'] });
    setEditDialogOpen(false);
    toast({
      title: "Usuário atualizado",
      description: "O usuário foi atualizado com sucesso",
    });
  };

  const handleDeleteSuccess = () => {
    queryClient.invalidateQueries({ queryKey: ['users'] });
    setDeleteDialogOpen(false);
    toast({
      title: "Usuário removido",
      description: "O usuário foi removido com sucesso",
    });
  };

  const handlePermissionSuccess = () => {
    queryClient.invalidateQueries({ queryKey: ['users'] });
    setPermissionsDialogOpen(false);
    toast({
      title: "Permissões atualizadas",
      description: "As permissões do usuário foram atualizadas com sucesso",
    });
  };

  if (error) {
    console.error("Error loading users:", error);
    toast({
      title: "Erro ao carregar usuários",
      description: "Não foi possível carregar a lista de usuários",
      variant: "destructive",
    });
  }

  // Filter users based on role for the tabs
  const limitedAccessUsers = users?.filter(user => user.role === 'limited_access') || [];
  const adminStaffUsers = users?.filter(user => user.role === 'admin_staff') || [];
  const subscriberUsers = users?.filter(user => user.role === 'subscriber') || [];
  const adminUsers = users?.filter(user => user.role === 'admin') || [];

  const canManageUsers = isAdmin() || isSubscriber();
  const canAddUsers = isAdmin() || isSubscriber();

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
        <h1 className="text-3xl font-bold tracking-tight">Gerenciamento de Usuários</h1>
        {canAddUsers && (
          <Button onClick={() => setAddDialogOpen(true)} size="lg" className="shadow-md">
            <Plus className="h-5 w-5 mr-2" />
            Novo Usuário
          </Button>
        )}
      </div>
      
      <Card className="border rounded-lg shadow-sm">
        <CardContent className="p-6">
          <Tabs defaultValue={isAdmin() ? "all" : "limited_access"} className="w-full">
            <TabsList className="mb-6 grid w-full grid-cols-2 md:grid-cols-5 rounded-lg bg-muted p-1">
              {isAdmin() && <TabsTrigger value="all">Todos</TabsTrigger>}
              {isAdmin() && <TabsTrigger value="subscribers">Assinantes</TabsTrigger>}
              {isAdmin() && <TabsTrigger value="admins">Administradores</TabsTrigger>}
              {(isAdmin() || isSubscriber()) && <TabsTrigger value="limited_access">Acesso Limitado</TabsTrigger>}
              {isAdmin() && <TabsTrigger value="admin_staff">Equipe Admin</TabsTrigger>}
            </TabsList>
            
            {isAdmin() && (
              <TabsContent value="all" className="mt-4">
                {isLoading ? (
                  <div className="space-y-3">
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                  </div>
                ) : (
                  <UsersTable 
                    users={users || []} 
                    onEdit={(user) => {
                      setSelectedUser(user);
                      setEditDialogOpen(true);
                    }}
                    onDelete={(user) => {
                      setSelectedUser(user);
                      setDeleteDialogOpen(true);
                    }}
                    onManagePermissions={(user) => {
                      setSelectedUser(user);
                      setPermissionsDialogOpen(true);
                    }}
                    currentUser={currentUser}
                  />
                )}
              </TabsContent>
            )}
            
            {isAdmin() && (
              <TabsContent value="subscribers" className="mt-4">
                {isLoading ? (
                  <div className="space-y-3">
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                  </div>
                ) : (
                  <UsersTable 
                    users={subscriberUsers} 
                    onEdit={(user) => {
                      setSelectedUser(user);
                      setEditDialogOpen(true);
                    }}
                    onDelete={(user) => {
                      setSelectedUser(user);
                      setDeleteDialogOpen(true);
                    }}
                    onManagePermissions={(user) => {
                      setSelectedUser(user);
                      setPermissionsDialogOpen(true);
                    }}
                    currentUser={currentUser}
                  />
                )}
              </TabsContent>
            )}
            
            {isAdmin() && (
              <TabsContent value="admins" className="mt-4">
                {isLoading ? (
                  <div className="space-y-3">
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                  </div>
                ) : (
                  <UsersTable 
                    users={adminUsers} 
                    onEdit={(user) => {
                      setSelectedUser(user);
                      setEditDialogOpen(true);
                    }}
                    onDelete={(user) => {
                      setSelectedUser(user);
                      setDeleteDialogOpen(true);
                    }}
                    onManagePermissions={(user) => {
                      setSelectedUser(user);
                      setPermissionsDialogOpen(true);
                    }}
                    currentUser={currentUser}
                  />
                )}
              </TabsContent>
            )}
            
            {(isAdmin() || isSubscriber()) && (
              <TabsContent value="limited_access" className="mt-4">
                {isLoading ? (
                  <div className="space-y-3">
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                  </div>
                ) : (
                  <UsersTable 
                    users={limitedAccessUsers} 
                    onEdit={(user) => {
                      setSelectedUser(user);
                      setEditDialogOpen(true);
                    }}
                    onDelete={(user) => {
                      setSelectedUser(user);
                      setDeleteDialogOpen(true);
                    }}
                    onManagePermissions={(user) => {
                      setSelectedUser(user);
                      setPermissionsDialogOpen(true);
                    }}
                    currentUser={currentUser}
                    showPermissions
                  />
                )}
              </TabsContent>
            )}
            
            {isAdmin() && (
              <TabsContent value="admin_staff" className="mt-4">
                {isLoading ? (
                  <div className="space-y-3">
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                  </div>
                ) : (
                  <UsersTable 
                    users={adminStaffUsers} 
                    onEdit={(user) => {
                      setSelectedUser(user);
                      setEditDialogOpen(true);
                    }}
                    onDelete={(user) => {
                      setSelectedUser(user);
                      setDeleteDialogOpen(true);
                    }}
                    onManagePermissions={(user) => {
                      setSelectedUser(user);
                      setPermissionsDialogOpen(true);
                    }}
                    currentUser={currentUser}
                    showPermissions
                  />
                )}
              </TabsContent>
            )}
          </Tabs>
        </CardContent>
      </Card>

      {addDialogOpen && (
        <AddUserDialog 
          open={addDialogOpen} 
          onClose={() => setAddDialogOpen(false)} 
          onSuccess={handleAddSuccess}
        />
      )}
      
      {editDialogOpen && selectedUser && (
        <EditUserDialog
          open={editDialogOpen}
          user={selectedUser}
          onClose={() => setEditDialogOpen(false)}
          onSuccess={handleEditSuccess}
        />
      )}
      
      {deleteDialogOpen && selectedUser && (
        <DeleteUserDialog
          open={deleteDialogOpen}
          user={selectedUser}
          onClose={() => setDeleteDialogOpen(false)}
          onSuccess={handleDeleteSuccess}
        />
      )}
      
      {permissionsDialogOpen && selectedUser && (
        <UserPermissionsDialog
          open={permissionsDialogOpen}
          user={selectedUser}
          onClose={() => setPermissionsDialogOpen(false)}
          onSuccess={handlePermissionSuccess}
        />
      )}
    </div>
  );
}

interface UsersTableProps {
  users: UserWithPermissions[];
  onEdit: (user: UserWithPermissions) => void;
  onDelete: (user: UserWithPermissions) => void;
  onManagePermissions: (user: UserWithPermissions) => void;
  currentUser: User | null;
  showPermissions?: boolean;
}

function UsersTable({ users, onEdit, onDelete, onManagePermissions, currentUser, showPermissions }: UsersTableProps) {
  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'admin': return 'Administrador';
      case 'subscriber': return 'Assinante';
      case 'limited_access': return 'Acesso Limitado';
      case 'admin_staff': return 'Equipe Admin';
      default: return role;
    }
  };
  
  const getRoleBadgeClass = (role: string) => {
    switch (role) {
      case 'admin': return 'bg-red-100 text-red-800';
      case 'subscriber': return 'bg-blue-100 text-blue-800';
      case 'limited_access': return 'bg-green-100 text-green-800';
      case 'admin_staff': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };
  
  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Nome</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Função</TableHead>
            {showPermissions && <TableHead>Permissões</TableHead>}
            <TableHead>Data de Criação</TableHead>
            <TableHead className="text-right">Ações</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.length === 0 ? (
            <TableRow>
              <TableCell colSpan={showPermissions ? 6 : 5} className="text-center py-6">
                Nenhum usuário encontrado
              </TableCell>
            </TableRow>
          ) : (
            users.map((user) => (
              <TableRow key={user.id}>
                <TableCell className="font-medium">{user.name}</TableCell>
                <TableCell>{user.email}</TableCell>
                <TableCell>
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getRoleBadgeClass(user.role)}`}>
                    {getRoleLabel(user.role)}
                  </span>
                </TableCell>
                {showPermissions && (
                  <TableCell>
                    {user.permissions && user.permissions.length > 0 ? (
                      <div className="flex flex-wrap gap-1">
                        {user.permissions.map((permission, index) => (
                          <span key={index} className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                            {permission}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="text-gray-500 text-xs">Nenhuma permissão</span>
                    )}
                  </TableCell>
                )}
                <TableCell>
                  {new Date(user.created_at).toLocaleDateString('pt-BR')}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    {(user.role === 'limited_access' || user.role === 'admin_staff') && (
                      <Button variant="outline" size="sm" onClick={() => onManagePermissions(user)}>
                        <Shield className="h-4 w-4" />
                      </Button>
                    )}
                    <Button variant="outline" size="sm" onClick={() => onEdit(user)}
                      disabled={currentUser?.id === user.id}>
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => onDelete(user)}
                      disabled={currentUser?.id === user.id}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}
