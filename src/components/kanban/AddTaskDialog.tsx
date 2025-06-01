
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Trash2 } from 'lucide-react';
import { Project } from '@/types';
import { KanbanChecklistItem } from '@/types/kanban';

interface AddTaskDialogProps {
  open: boolean;
  onClose: () => void;
  onAddTask: (title: string, description?: string, checklist?: KanbanChecklistItem[], projectId?: string) => void;
  isProjectBoard?: boolean;
}

export function AddTaskDialog({ open, onClose, onAddTask, isProjectBoard = false }: AddTaskDialogProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [checklist, setChecklist] = useState<KanbanChecklistItem[]>([]);
  const [newChecklistItem, setNewChecklistItem] = useState('');
  const [selectedProjectId, setSelectedProjectId] = useState<string>('');
  const [projects, setProjects] = useState<Project[]>([]);

  // Carregar projetos do localStorage
  useEffect(() => {
    if (isProjectBoard) {
      try {
        const savedProjects = localStorage.getItem('projects');
        if (savedProjects) {
          const parsedProjects = JSON.parse(savedProjects);
          setProjects(parsedProjects);
        }
      } catch (error) {
        console.error('Error loading projects:', error);
      }
    }
  }, [isProjectBoard, open]);

  // Reset form when dialog opens/closes
  useEffect(() => {
    if (open) {
      setTitle('');
      setDescription('');
      setChecklist([]);
      setNewChecklistItem('');
      setSelectedProjectId('');
    }
  }, [open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim()) {
      onAddTask(
        title.trim(), 
        description.trim() || undefined, 
        checklist.length > 0 ? checklist : undefined,
        isProjectBoard ? selectedProjectId : undefined
      );
      handleClose();
    }
  };

  const handleClose = () => {
    setTitle('');
    setDescription('');
    setChecklist([]);
    setNewChecklistItem('');
    setSelectedProjectId('');
    onClose();
  };

  const handleAddChecklistItem = (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (newChecklistItem.trim()) {
      const newItem: KanbanChecklistItem = {
        id: `checklist-temp-${Date.now()}-${Math.random()}`,
        task_id: '', // Will be set when task is created
        title: newChecklistItem.trim(),
        completed: false,
        order: checklist.length + 1,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      
      setChecklist(prev => [...prev, newItem]);
      setNewChecklistItem('');
    }
  };

  const updateChecklistItem = (id: string, field: keyof KanbanChecklistItem, value: any) => {
    setChecklist(prev => prev.map(item => 
      item.id === id ? { ...item, [field]: value, updated_at: new Date().toISOString() } : item
    ));
  };

  const removeChecklistItem = (id: string) => {
    setChecklist(prev => prev.filter(item => item.id !== id));
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Nova Tarefa</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="title">Título</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Digite o título da tarefa"
              required
            />
          </div>

          {isProjectBoard && (
            <div>
              <Label htmlFor="project">Projeto</Label>
              <Select value={selectedProjectId} onValueChange={setSelectedProjectId} required>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione um projeto" />
                </SelectTrigger>
                <SelectContent>
                  {projects.map((project) => (
                    <SelectItem key={project.id} value={project.id}>
                      {project.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div>
            <Label htmlFor="description">Descrição</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Digite uma descrição (opcional)"
              rows={3}
            />
          </div>

          <div>
            <Label>Subtarefas (opcional)</Label>
            <div className="space-y-2 mb-3 max-h-40 overflow-y-auto">
              {checklist.map((item) => (
                <div key={item.id} className="flex items-center gap-2 p-2 border rounded">
                  <Checkbox
                    checked={item.completed}
                    onCheckedChange={(checked) => 
                      updateChecklistItem(item.id, 'completed', !!checked)
                    }
                  />
                  <Input
                    value={item.title}
                    onChange={(e) => 
                      updateChecklistItem(item.id, 'title', e.target.value)
                    }
                    className="flex-1"
                    placeholder="Digite a subtarefa"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => removeChecklistItem(item.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>

            <div className="flex gap-2">
              <Input
                value={newChecklistItem}
                onChange={(e) => setNewChecklistItem(e.target.value)}
                placeholder="Adicionar subtarefa"
                className="flex-1"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddChecklistItem(e);
                  }
                }}
              />
              <Button 
                type="button" 
                size="sm"
                onClick={handleAddChecklistItem}
                disabled={!newChecklistItem.trim()}
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={handleClose}>
              Cancelar
            </Button>
            <Button type="submit" disabled={!title.trim()}>
              Criar Tarefa
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
