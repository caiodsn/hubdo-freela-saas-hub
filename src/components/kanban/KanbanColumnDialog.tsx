
import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface KanbanColumn {
  id: string;
  title: string;
  color: string;
  tasks: any[];
}

interface KanbanColumnDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (columnData: { title: string; color: string }) => void;
  column?: KanbanColumn | null;
}

const colorOptions = [
  { value: "bg-gray-100 border-gray-300", label: "Cinza", preview: "bg-gray-100" },
  { value: "bg-blue-50 border-blue-300", label: "Azul", preview: "bg-blue-50" },
  { value: "bg-green-50 border-green-300", label: "Verde", preview: "bg-green-50" },
  { value: "bg-yellow-50 border-yellow-300", label: "Amarelo", preview: "bg-yellow-50" },
  { value: "bg-red-50 border-red-300", label: "Vermelho", preview: "bg-red-50" },
  { value: "bg-purple-50 border-purple-300", label: "Roxo", preview: "bg-purple-50" },
  { value: "bg-pink-50 border-pink-300", label: "Rosa", preview: "bg-pink-50" },
  { value: "bg-indigo-50 border-indigo-300", label: "Índigo", preview: "bg-indigo-50" },
];

export function KanbanColumnDialog({ isOpen, onClose, onSave, column }: KanbanColumnDialogProps) {
  const [title, setTitle] = useState('');
  const [color, setColor] = useState('bg-gray-100 border-gray-300');

  useEffect(() => {
    if (column) {
      setTitle(column.title);
      setColor(column.color);
    } else {
      setTitle('');
      setColor('bg-gray-100 border-gray-300');
    }
  }, [column, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    
    onSave({ title, color });
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>
            {column ? 'Editar Coluna' : 'Nova Coluna'}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="title">Título *</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Digite o título da coluna"
              required
            />
          </div>

          <div>
            <Label htmlFor="color">Cor</Label>
            <Select value={color} onValueChange={setColor}>
              <SelectTrigger>
                <SelectValue>
                  <div className="flex items-center gap-2">
                    <div className={`w-4 h-4 rounded ${colorOptions.find(opt => opt.value === color)?.preview}`} />
                    {colorOptions.find(opt => opt.value === color)?.label}
                  </div>
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {colorOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    <div className="flex items-center gap-2">
                      <div className={`w-4 h-4 rounded ${option.preview}`} />
                      {option.label}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit">
              {column ? 'Atualizar' : 'Criar'} Coluna
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
