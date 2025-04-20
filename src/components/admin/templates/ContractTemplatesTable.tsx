
import React from 'react';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Edit, Trash2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { ContractTemplate, CONTRACT_TEMPLATES_CATEGORIES } from '@/types/contracts';
import { formatDate } from '@/helpers/dateUtils';

interface ContractTemplatesTableProps {
  templates: ContractTemplate[];
  onEdit: (template: ContractTemplate) => void;
  onDelete: (template: ContractTemplate) => void;
}

export function ContractTemplatesTable({ templates, onEdit, onDelete }: ContractTemplatesTableProps) {
  const getCategoryLabel = (categoryValue: string) => {
    const category = CONTRACT_TEMPLATES_CATEGORIES.find(c => c.value === categoryValue);
    return category ? category.label : categoryValue;
  };

  return (
    <div className="border rounded-md">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Nome</TableHead>
            <TableHead>Categoria</TableHead>
            <TableHead>Tipo</TableHead>
            <TableHead>Criado em</TableHead>
            <TableHead className="text-right">Ações</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {templates.map((template) => (
            <TableRow key={template.id}>
              <TableCell className="font-medium">{template.title}</TableCell>
              <TableCell>
                <Badge variant="outline">{getCategoryLabel(template.category)}</Badge>
              </TableCell>
              <TableCell>
                {template.is_system ? (
                  <Badge variant="secondary">Sistema</Badge>
                ) : (
                  <Badge variant="default">Personalizado</Badge>
                )}
              </TableCell>
              <TableCell>{formatDate(template.created_at)}</TableCell>
              <TableCell className="text-right">
                <div className="flex justify-end gap-2">
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    onClick={() => onEdit(template)}
                    title="Editar modelo"
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    onClick={() => onDelete(template)}
                    title="Excluir modelo"
                    className="text-destructive hover:text-destructive/90"
                    disabled={template.is_system}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
