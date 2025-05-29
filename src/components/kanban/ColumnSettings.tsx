
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { Settings, Plus, Edit, Trash2, ArrowLeft, ArrowRight } from 'lucide-react';
import { AddColumnDialog } from './AddColumnDialog';
import { KanbanColumn } from '@/types/kanban';

interface ColumnSettingsProps {
  columns: KanbanColumn[];
  onAddColumn: (title: string, color: string) => void;
  onReorderColumns: (columnIds: string[]) => void;
}

export function ColumnSettings({ columns, onAddColumn, onReorderColumns }: ColumnSettingsProps) {
  const [isAddColumnOpen, setIsAddColumnOpen] = useState(false);

  const moveColumn = (columnId: string, direction: 'left' | 'right') => {
    const sortedColumns = [...columns].sort((a, b) => a.order - b.order);
    const currentIndex = sortedColumns.findIndex(col => col.id === columnId);
    
    if (
      (direction === 'left' && currentIndex === 0) ||
      (direction === 'right' && currentIndex === sortedColumns.length - 1)
    ) {
      return;
    }

    const newColumns = [...sortedColumns];
    const targetIndex = direction === 'left' ? currentIndex - 1 : currentIndex + 1;
    
    [newColumns[currentIndex], newColumns[targetIndex]] = [newColumns[targetIndex], newColumns[currentIndex]];
    
    onReorderColumns(newColumns.map(col => col.id));
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm">
            <Settings className="h-4 w-4 mr-1" />
            Configurar Colunas
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuItem onClick={() => setIsAddColumnOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Adicionar Coluna
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          {columns.sort((a, b) => a.order - b.order).map((column, index) => (
            <div key={column.id}>
              <div className="px-2 py-1.5 text-sm font-medium text-muted-foreground">
                {column.title}
              </div>
              <div className="flex gap-1 px-2 pb-2">
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 px-2"
                  onClick={() => moveColumn(column.id, 'left')}
                  disabled={index === 0}
                >
                  <ArrowLeft className="h-3 w-3" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 px-2"
                  onClick={() => moveColumn(column.id, 'right')}
                  disabled={index === columns.length - 1}
                >
                  <ArrowRight className="h-3 w-3" />
                </Button>
              </div>
              {index < columns.length - 1 && <DropdownMenuSeparator />}
            </div>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      <AddColumnDialog
        open={isAddColumnOpen}
        onClose={() => setIsAddColumnOpen(false)}
        onAddColumn={onAddColumn}
      />
    </>
  );
}
