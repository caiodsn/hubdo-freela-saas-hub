
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Plus, MoreHorizontal, Trash2 } from 'lucide-react';
import { KanbanBoard } from '@/types/kanban';

interface BoardSelectorProps {
  boards: KanbanBoard[];
  currentBoardId: string;
  onBoardChange: (boardId: string) => void;
  onAddBoard: (name: string, description?: string) => void;
  onDeleteBoard: (boardId: string) => void;
}

export function BoardSelector({ 
  boards, 
  currentBoardId, 
  onBoardChange, 
  onAddBoard, 
  onDeleteBoard 
}: BoardSelectorProps) {
  const [isAddBoardOpen, setIsAddBoardOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      onAddBoard(name.trim(), description.trim() || undefined);
      setName('');
      setDescription('');
      setIsAddBoardOpen(false);
    }
  };

  const handleDeleteBoard = () => {
    onDeleteBoard(currentBoardId);
  };

  const currentBoard = boards.find(b => b.id === currentBoardId);
  
  // Apenas o Hub de Tarefas e o board de Projetos não podem ser excluídos
  // E deve ter pelo menos um board além desses dois essenciais
  const protectedBoards = ['all-tasks', 'projects-board'];
  const isProtectedBoard = protectedBoards.includes(currentBoardId);
  const deletableBoards = boards.filter(b => !protectedBoards.includes(b.id));
  const canDelete = !isProtectedBoard && deletableBoards.length > 1;

  return (
    <>
      <div className="flex items-center gap-2">
        <Select value={currentBoardId} onValueChange={onBoardChange}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Selecionar Kanban" />
          </SelectTrigger>
          <SelectContent>
            {boards.map((board) => (
              <SelectItem key={board.id} value={board.id}>
                {board.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => setIsAddBoardOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Novo Kanban
            </DropdownMenuItem>
            {canDelete && currentBoard && (
              <DropdownMenuItem 
                onClick={handleDeleteBoard}
                className="text-red-600"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Excluir "{currentBoard.name}"
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <Dialog open={isAddBoardOpen} onOpenChange={setIsAddBoardOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Novo Kanban</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="name">Nome</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Digite o nome do Kanban"
                required
              />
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
              <Button type="button" variant="outline" onClick={() => setIsAddBoardOpen(false)}>
                Cancelar
              </Button>
              <Button type="submit">Criar Kanban</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
