
import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, Plus, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface User {
  id: string;
  auth_id?: string;
  name: string;
  email: string;
  role: string;
  created_at?: string;
  updated_at?: string;
}

interface EnrolledUser extends User {
  enrollmentId?: string;
}

interface EnrollmentsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  courseId: string;
  courseTitle: string;
}

export function EnrollmentsDialog({
  open,
  onOpenChange,
  courseId,
  courseTitle,
}: EnrollmentsDialogProps) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [enrolledUsers, setEnrolledUsers] = useState<EnrolledUser[]>([]);
  const [availableUsers, setAvailableUsers] = useState<User[]>([]);
  const [selectedUserId, setSelectedUserId] = useState<string>("");
  const [addingUser, setAddingUser] = useState(false);
  const [removingUser, setRemovingUser] = useState<string | null>(null);

  // Load enrolled users and available users
  useEffect(() => {
    if (open && courseId) {
      loadData();
    }
  }, [open, courseId]);

  const loadData = async () => {
    try {
      setLoading(true);
      
      // Get enrolled users
      const { data: enrollments, error: enrollmentsError } = await supabase
        .from("course_enrollments")
        .select("id, user_id")
        .eq("course_id", courseId);
      
      if (enrollmentsError) throw enrollmentsError;
      
      // Get user details for enrolled users
      let enrolledUsersData: EnrolledUser[] = [];
      if (enrollments && enrollments.length > 0) {
        const userIds = enrollments.map(e => e.user_id);
        
        const { data: users, error: usersError } = await supabase
          .from("app_users")
          .select("id, name, email, role, auth_id, created_at, updated_at")
          .in("auth_id", userIds);
        
        if (usersError) throw usersError;
        
        if (users) {
          enrolledUsersData = users.map(user => ({
            ...user,
            enrollmentId: enrollments.find(e => e.user_id === user.auth_id)?.id
          }));
        }
      }
      
      // Get available users that are not enrolled
      const { data: allUsers, error: allUsersError } = await supabase
        .from("app_users")
        .select("id, auth_id, name, email, role, created_at, updated_at");
      
      if (allUsersError) throw allUsersError;
      
      // Filter out already enrolled users
      const enrolledIds = enrollments?.map(e => e.user_id) || [];
      const availableUsersData = allUsers?.filter(user => 
        !enrolledIds.includes(user.auth_id || '')
      ) || [];
      
      setEnrolledUsers(enrolledUsersData);
      setAvailableUsers(availableUsersData);
    } catch (error: any) {
      console.error("Error loading enrollments:", error);
      toast({
        title: "Erro ao carregar matrículas",
        description: error.message || "Ocorreu um erro ao carregar as matrículas",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  async function handleAddUser() {
    if (!selectedUserId) return;
    
    try {
      setAddingUser(true);
      
      // Find the selected user
      const selectedUser = availableUsers.find(user => user.id === selectedUserId);
      if (!selectedUser) throw new Error("Usuário não encontrado");
      
      // Use auth_id from the selected user or fall back to the id if auth_id is not available
      const userId = selectedUser.auth_id || selectedUser.id;
      
      // Add enrollment
      const { error } = await supabase
        .from("course_enrollments")
        .insert({
          course_id: courseId,
          user_id: userId
        });
      
      if (error) throw error;
      
      toast({
        title: "Usuário matriculado",
        description: `${selectedUser.name} foi matriculado no curso com sucesso.`,
      });
      
      // Reset and reload
      setSelectedUserId("");
      await loadData();
    } catch (error: any) {
      console.error("Error adding enrollment:", error);
      toast({
        title: "Erro ao adicionar matrícula",
        description: error.message || "Ocorreu um erro ao adicionar a matrícula",
        variant: "destructive",
      });
    } finally {
      setAddingUser(false);
    }
  }

  async function handleRemoveUser(userId: string, enrollmentId?: string) {
    if (!enrollmentId) return;
    
    try {
      setRemovingUser(userId);
      
      const { error } = await supabase
        .from("course_enrollments")
        .delete()
        .eq("id", enrollmentId);
      
      if (error) throw error;
      
      toast({
        title: "Matrícula removida",
        description: "O usuário foi removido do curso com sucesso.",
      });
      
      await loadData();
    } catch (error: any) {
      console.error("Error removing enrollment:", error);
      toast({
        title: "Erro ao remover matrícula",
        description: error.message || "Ocorreu um erro ao remover a matrícula",
        variant: "destructive",
      });
    } finally {
      setRemovingUser(null);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Gerenciar Matrículas</DialogTitle>
          <DialogDescription>
            Gerencie os usuários matriculados no curso "{courseTitle}".
          </DialogDescription>
        </DialogHeader>

        <div className="py-4 space-y-6">
          {/* Add user section */}
          <div className="space-y-2">
            <h3 className="text-sm font-medium">Adicionar Usuário</h3>
            <div className="flex space-x-2">
              <Select
                value={selectedUserId}
                onValueChange={setSelectedUserId}
              >
                <SelectTrigger className="flex-1">
                  <SelectValue placeholder="Selecione um usuário" />
                </SelectTrigger>
                <SelectContent>
                  {availableUsers.length === 0 ? (
                    <SelectItem value="none" disabled>
                      Nenhum usuário disponível
                    </SelectItem>
                  ) : (
                    availableUsers.map((user) => (
                      <SelectItem key={user.id} value={user.id}>
                        {user.name} ({user.email})
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
              <Button
                onClick={handleAddUser}
                disabled={addingUser || !selectedUserId}
                size="sm"
              >
                {addingUser ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
              </Button>
            </div>
          </div>

          {/* Enrolled users list */}
          <div className="space-y-2">
            <h3 className="text-sm font-medium">Usuários Matriculados</h3>
            {loading ? (
              <div className="flex justify-center py-4">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            ) : enrolledUsers.length === 0 ? (
              <p className="text-muted-foreground text-sm py-2">
                Nenhum usuário matriculado neste curso.
              </p>
            ) : (
              <div className="border rounded-md divide-y">
                {enrolledUsers.map((user) => (
                  <div
                    key={user.id}
                    className="flex items-center justify-between p-3"
                  >
                    <div className="flex flex-col">
                      <span className="font-medium">{user.name}</span>
                      <span className="text-sm text-muted-foreground">
                        {user.email}
                      </span>
                      <div className="mt-1">
                        <Badge variant="outline" className="text-xs">
                          {user.role === 'admin' 
                            ? 'Administrador' 
                            : user.role === 'subscriber'
                              ? 'Assinante'
                              : 'Usuário'}
                        </Badge>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRemoveUser(user.id || '', user.enrollmentId)}
                      disabled={!!removingUser}
                      className="text-red-500 hover:text-red-700 hover:bg-red-50"
                    >
                      {removingUser === user.id ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <X className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button onClick={() => onOpenChange(false)}>Fechar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
