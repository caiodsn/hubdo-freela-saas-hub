
import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ProjectTask } from "@/types";

interface ProjectTaskDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (task: ProjectTask) => void;
  task: ProjectTask | null;
  projectId: string;
}

export function ProjectTaskDialog({ isOpen, onClose, onSave, task, projectId }: ProjectTaskDialogProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [completed, setCompleted] = useState(false);
  const [status, setStatus] = useState<'todo' | 'in_progress' | 'review' | 'done'>('todo');

  useEffect(() => {
    if (task) {
      setTitle(task.title);
      setDescription(task.description || "");
      setCompleted(task.completed || false);
      setStatus(task.status || 'todo');
    } else {
      setTitle("");
      setDescription("");
      setCompleted(false);
      setStatus('todo');
    }
  }, [task, isOpen]);

  // Quando o checkbox de concluído muda, atualizar o status
  useEffect(() => {
    if (completed) {
      setStatus('done');
    } else if (status === 'done') {
      setStatus('todo');
    }
  }, [completed]);

  // Quando o status muda para done, marcar como concluído
  useEffect(() => {
    if (status === 'done') {
      setCompleted(true);
    } else {
      setCompleted(false);
    }
  }, [status]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const updatedTask: ProjectTask = {
      id: task?.id || `task-${Date.now()}`,
      project_id: projectId,
      projectId: projectId,
      title,
      description,
      completed: status === 'done',
      status,
      created_at: task?.created_at || new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    
    onSave(updatedTask);
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'todo':
        return 'A Fazer';
      case 'in_progress':
        return 'Em Andamento';
      case 'review':
        return 'Revisão';
      case 'done':
        return 'Concluído';
      default:
        return 'A Fazer';
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>{task ? "Editar Tarefa" : "Nova Tarefa"}</DialogTitle>
          </DialogHeader>
          
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="task-title">Título</Label>
              <Input
                id="task-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>
            
            <div className="grid gap-2">
              <Label htmlFor="task-description">Descrição</Label>
              <Textarea
                id="task-description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="task-status">Status</Label>
              <Select value={status} onValueChange={(value: 'todo' | 'in_progress' | 'review' | 'done') => setStatus(value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="todo">{getStatusLabel('todo')}</SelectItem>
                  <SelectItem value="in_progress">{getStatusLabel('in_progress')}</SelectItem>
                  <SelectItem value="review">{getStatusLabel('review')}</SelectItem>
                  <SelectItem value="done">{getStatusLabel('done')}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="flex items-center space-x-2">
              <Checkbox 
                id="task-completed" 
                checked={completed} 
                onCheckedChange={(checked) => {
                  setCompleted(checked as boolean);
                  if (checked) {
                    setStatus('done');
                  }
                }}
              />
              <Label htmlFor="task-completed">Tarefa concluída</Label>
            </div>
          </div>
          
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit">
              {task ? "Salvar alterações" : "Criar tarefa"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
