
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { Settings, Plus, ArrowUp, ArrowDown, Edit, Trash2 } from 'lucide-react';
import { AddColumnDialog } from './AddColumnDialog';
import { EditColumnDialog } from './EditColumnDialog';
import { KanbanColumn } from '@/types/kanban';

interface ColumnSettingsProps {
  columns: KanbanColumn[];
  onAddColumn: (title: string, color: string) => void;
  onUpdateColumn: (columnId: string, updates: Partial<KanbanColumn>) => void;
  onDeleteColumn: (columnId: string) => void;
  onReorderColumns: (columnIds: string[]) => void;
}

export function ColumnSettings({ 
  columns, 
  onAddColumn, 
  onUpdateColumn, 
  onDeleteColumn, 
  onReorderColumns 
}: ColumnSettingsProps) {
  const [isAddColumnOpen, setIsAddColumnOpen] = useState(false);
  const [isEditColumnOpen, setIsEditColumnOpen] = useState(false);
  const [editingColumn, setEditingColumn] = useState<KanbanColumn | null>(null);

  const moveColumn = (columnId: string, direction: 'up' | 'down') => {
    const sortedColumns = [...columns].sort((a, b) => a.order - b.order);
    const currentIndex = sortedColumns.findIndex(col => col.id === columnId);
    
    if (
      (direction === 'up' && currentIndex === 0) ||
      (direction === 'down' && currentIndex === sortedColumns.length - 1)
    ) {
      return;
    }

    const newColumns = [...sortedColumns];
    const targetIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
    
    [newColumns[currentIndex], newColumns[targetIndex]] = [newColumns[targetIndex], newColumns[currentIndex]];
    
    onReorderColumns(newColumns.map(col => col.id));
  };

  const handleEditColumn = (column: KanbanColumn) => {
    setEditingColumn(column);
    setIsEditColumnOpen(true);
  };

  const sortedColumns = [...columns].sort((a, b) => a.order - b.order);

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm">
            <Settings className="h-4 w-4 mr-1" />
            Configurar Colunas
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-80">
          <DropdownMenuItem onClick={() => setIsAddColumnOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Adicionar Coluna
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          
          <div className="p-2">
            <div className="text-sm font-medium text-muted-foreground mb-2">
              Organizar Colunas
            </div>
            <div className="space-y-2">
              {sortedColumns.map((column, index) => (
                <div 
                  key={column.id} 
                  className="flex items-center justify-between p-2 border rounded-md bg-background"
                >
                  <div className="flex items-center gap-2 flex-1">
                    <div
                      className="w-3 h-3 rounded-full flex-shrink-0"
                      style={{ backgroundColor: column.color }}
                    />
                    <span className="text-sm font-medium truncate">
                      {column.title}
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-6 w-6 p-0"
                      onClick={() => moveColumn(column.id, 'up')}
                      disabled={index === 0}
                    >
                      <ArrowUp className="h-3 w-3" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-6 w-6 p-0"
                      onClick={() => moveColumn(column.id, 'down')}
                      disabled={index === sortedColumns.length - 1}
                    >
                      <ArrowDown className="h-3 w-3" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-6 w-6 p-0"
                      onClick={() => handleEditColumn(column)}
                    >
                      <Edit className="h-3 w-3" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-6 w-6 p-0 text-red-600 hover:text-red-700"
                      onClick={() => onDeleteColumn(column.id)}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </DropdownMenuContent>
      </DropdownMenu>

      <AddColumnDialog
        open={isAddColumnOpen}
        onClose={() => setIsAddColumnOpen(false)}
        onAddColumn={onAddColumn}
      />

      {editingColumn && (
        <EditColumnDialog
          open={isEditColumnOpen}
          onClose={() => {
            setIsEditColumnOpen(false);
            setEditingColumn(null);
          }}
          column={editingColumn}
          onUpdateColumn={onUpdateColumn}
        />
      )}
    </>
  );
}
