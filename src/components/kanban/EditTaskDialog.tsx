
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Plus, Trash2 } from 'lucide-react';
import { KanbanTask, KanbanChecklistItem } from '@/types/kanban';

interface EditTaskDialogProps {
  open: boolean;
  onClose: () => void;
  task: KanbanTask;
  onUpdateTask: (taskId: string, updates: Partial<KanbanTask>) => void;
  onAddChecklistItem: (taskId: string, title: string) => void;
  onUpdateChecklistItem: (taskId: string, itemId: string, updates: Partial<KanbanChecklistItem>) => void;
  onDeleteChecklistItem: (taskId: string, itemId: string) => void;
}

export function EditTaskDialog({ 
  open, 
  onClose, 
  task, 
  onUpdateTask,
  onAddChecklistItem,
  onUpdateChecklistItem,
  onDeleteChecklistItem
}: EditTaskDialogProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [newChecklistItem, setNewChecklistItem] = useState('');

  useEffect(() => {
    if (task && open) {
      setTitle(task.title);
      setDescription(task.description || '');
      setPriority(task.priority);
    }
  }, [task, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim()) {
      onUpdateTask(task.id, {
        title: title.trim(),
        description: description.trim() || undefined,
        priority,
      });
      onClose();
    }
  };

  const handleAddChecklistItem = (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (newChecklistItem.trim()) {
      onAddChecklistItem(task.id, newChecklistItem.trim());
      setNewChecklistItem('');
    }
  };

  const handleChecklistItemChange = (itemId: string, field: keyof KanbanChecklistItem, value: any) => {
    onUpdateChecklistItem(task.id, itemId, { [field]: value });
  };

  const completedItems = task.checklist?.filter(item => item.completed).length || 0;
  const totalItems = task.checklist?.length || 0;

  if (!task) return null;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Editar Tarefa</DialogTitle>
        </DialogHeader>
        <div className="space-y-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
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
              <div>
                <Label htmlFor="priority">Prioridade</Label>
                <Select value={priority} onValueChange={(value: 'low' | 'medium' | 'high') => setPriority(value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Baixa</SelectItem>
                    <SelectItem value="medium">Média</SelectItem>
                    <SelectItem value="high">Alta</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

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

            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={onClose}>
                Cancelar
              </Button>
              <Button type="submit">Salvar Alterações</Button>
            </div>
          </form>

          <div>
            <div className="flex items-center justify-between mb-3">
              <Label>Checklist ({completedItems}/{totalItems})</Label>
              {totalItems > 0 && (
                <div className="w-32 bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-green-600 h-2 rounded-full transition-all"
                    style={{ width: `${totalItems > 0 ? (completedItems / totalItems) * 100 : 0}%` }}
                  />
                </div>
              )}
            </div>
            
            <div className="space-y-2 mb-3 max-h-40 overflow-y-auto">
              {task.checklist?.map((item) => (
                <div key={item.id} className="flex items-center gap-2 p-2 border rounded">
                  <Checkbox
                    checked={item.completed}
                    onCheckedChange={(checked) => 
                      handleChecklistItemChange(item.id, 'completed', !!checked)
                    }
                  />
                  <Input
                    value={item.title}
                    onChange={(e) => 
                      handleChecklistItemChange(item.id, 'title', e.target.value)
                    }
                    className="flex-1"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => onDeleteChecklistItem(task.id, item.id)}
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
                placeholder="Adicionar item ao checklist"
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
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
