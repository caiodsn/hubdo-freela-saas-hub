
import { useState } from "react";
import { DragDropContext, Droppable, Draggable } from "react-beautiful-dnd";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, MoreVertical, Edit, Trash2 } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { KanbanTaskDialog } from "@/components/kanban/KanbanTaskDialog";
import { KanbanColumnDialog } from "@/components/kanban/KanbanColumnDialog";
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface KanbanTask {
  id: string;
  title: string;
  description?: string;
  priority: 'low' | 'medium' | 'high';
  projectId?: string;
  projectTitle?: string;
  subtasks: { id: string; title: string; completed: boolean }[];
  assignee?: string;
  dueDate?: string;
}

interface KanbanColumn {
  id: string;
  title: string;
  color: string;
  tasks: KanbanTask[];
}

const initialColumns: KanbanColumn[] = [
  {
    id: "todo",
    title: "A Fazer",
    color: "bg-gray-100 border-gray-300",
    tasks: [
      {
        id: "task-1",
        title: "Setup inicial do projeto",
        description: "Configurar ambiente e dependências",
        priority: "high",
        projectId: "1",
        projectTitle: "Website Empresa ABC",
        subtasks: [
          { id: "sub-1", title: "Instalar dependências", completed: true },
          { id: "sub-2", title: "Configurar banco", completed: false }
        ]
      }
    ]
  },
  {
    id: "in-progress",
    title: "Em Progresso",
    color: "bg-blue-50 border-blue-300",
    tasks: [
      {
        id: "task-2",
        title: "Design da interface",
        description: "Criar wireframes e protótipos",
        priority: "medium",
        projectId: "1",
        projectTitle: "Website Empresa ABC",
        subtasks: [
          { id: "sub-3", title: "Wireframes", completed: true },
          { id: "sub-4", title: "Protótipo", completed: false }
        ]
      }
    ]
  },
  {
    id: "review",
    title: "Em Revisão",
    color: "bg-yellow-50 border-yellow-300",
    tasks: []
  },
  {
    id: "done",
    title: "Concluído",
    color: "bg-green-50 border-green-300",
    tasks: []
  }
];

export default function KanbanPage() {
  const [columns, setColumns] = useState<KanbanColumn[]>(initialColumns);
  const [isTaskDialogOpen, setIsTaskDialogOpen] = useState(false);
  const [isColumnDialogOpen, setIsColumnDialogOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<KanbanTask | null>(null);
  const [selectedColumnId, setSelectedColumnId] = useState<string>("");
  const [editingColumn, setEditingColumn] = useState<KanbanColumn | null>(null);
  const { toast } = useToast();

  const handleDragEnd = (result: any) => {
    if (!result.destination) return;

    const { source, destination } = result;
    
    if (source.droppableId === destination.droppableId) {
      // Reordering within the same column
      const column = columns.find(col => col.id === source.droppableId);
      if (!column) return;

      const newTasks = Array.from(column.tasks);
      const [reorderedTask] = newTasks.splice(source.index, 1);
      newTasks.splice(destination.index, 0, reorderedTask);

      setColumns(columns.map(col => 
        col.id === source.droppableId 
          ? { ...col, tasks: newTasks }
          : col
      ));
    } else {
      // Moving between columns
      const sourceColumn = columns.find(col => col.id === source.droppableId);
      const destColumn = columns.find(col => col.id === destination.droppableId);
      
      if (!sourceColumn || !destColumn) return;

      const sourceTasks = Array.from(sourceColumn.tasks);
      const destTasks = Array.from(destColumn.tasks);
      const [movedTask] = sourceTasks.splice(source.index, 1);
      destTasks.splice(destination.index, 0, movedTask);

      setColumns(columns.map(col => {
        if (col.id === source.droppableId) {
          return { ...col, tasks: sourceTasks };
        }
        if (col.id === destination.droppableId) {
          return { ...col, tasks: destTasks };
        }
        return col;
      }));
    }
  };

  const handleAddTask = (columnId: string) => {
    setSelectedColumnId(columnId);
    setSelectedTask(null);
    setIsTaskDialogOpen(true);
  };

  const handleEditTask = (task: KanbanTask) => {
    setSelectedTask(task);
    setIsTaskDialogOpen(true);
  };

  const handleSaveTask = (task: KanbanTask) => {
    if (selectedTask) {
      // Edit existing task
      setColumns(columns.map(col => ({
        ...col,
        tasks: col.tasks.map(t => t.id === task.id ? task : t)
      })));
      toast({
        title: "Tarefa atualizada",
        description: "A tarefa foi atualizada com sucesso.",
      });
    } else {
      // Add new task
      const newTask = {
        ...task,
        id: `task-${Date.now()}`,
      };
      setColumns(columns.map(col => 
        col.id === selectedColumnId 
          ? { ...col, tasks: [...col.tasks, newTask] }
          : col
      ));
      toast({
        title: "Tarefa criada",
        description: "A tarefa foi criada com sucesso.",
      });
    }
    setIsTaskDialogOpen(false);
    setSelectedTask(null);
  };

  const handleDeleteTask = (taskId: string) => {
    setColumns(columns.map(col => ({
      ...col,
      tasks: col.tasks.filter(task => task.id !== taskId)
    })));
    toast({
      title: "Tarefa excluída",
      description: "A tarefa foi excluída com sucesso.",
    });
  };

  const handleAddColumn = () => {
    setEditingColumn(null);
    setIsColumnDialogOpen(true);
  };

  const handleEditColumn = (column: KanbanColumn) => {
    setEditingColumn(column);
    setIsColumnDialogOpen(true);
  };

  const handleSaveColumn = (columnData: { title: string; color: string }) => {
    if (editingColumn) {
      // Edit existing column
      setColumns(columns.map(col => 
        col.id === editingColumn.id 
          ? { ...col, title: columnData.title, color: columnData.color }
          : col
      ));
      toast({
        title: "Coluna atualizada",
        description: "A coluna foi atualizada com sucesso.",
      });
    } else {
      // Add new column
      const newColumn: KanbanColumn = {
        id: `column-${Date.now()}`,
        title: columnData.title,
        color: columnData.color,
        tasks: []
      };
      setColumns([...columns, newColumn]);
      toast({
        title: "Coluna criada",
        description: "A coluna foi criada com sucesso.",
      });
    }
    setIsColumnDialogOpen(false);
    setEditingColumn(null);
  };

  const handleDeleteColumn = (columnId: string) => {
    setColumns(columns.filter(col => col.id !== columnId));
    toast({
      title: "Coluna excluída",
      description: "A coluna foi excluída com sucesso.",
    });
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-500';
      case 'medium': return 'bg-yellow-500';
      case 'low': return 'bg-green-500';
      default: return 'bg-gray-500';
    }
  };

  const getPriorityText = (priority: string) => {
    switch (priority) {
      case 'high': return 'Alta';
      case 'medium': return 'Média';
      case 'low': return 'Baixa';
      default: return 'Normal';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Kanban</h1>
        <Button onClick={handleAddColumn}>
          <Plus className="h-4 w-4 mr-2" />
          Nova Coluna
        </Button>
      </div>

      <DragDropContext onDragEnd={handleDragEnd}>
        <div className="flex gap-6 overflow-x-auto pb-4">
          {columns.map((column) => (
            <div key={column.id} className="flex-shrink-0 w-80">
              <Card className={`${column.color} border-2`}>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{column.title}</CardTitle>
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary" className="text-xs">
                        {column.tasks.length}
                      </Badge>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent>
                          <DropdownMenuItem onClick={() => handleEditColumn(column)}>
                            <Edit className="h-4 w-4 mr-2" />
                            Editar
                          </DropdownMenuItem>
                          <DropdownMenuItem 
                            onClick={() => handleDeleteColumn(column.id)}
                            className="text-red-600"
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            Excluir
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={() => handleAddTask(column.id)}
                    className="w-full justify-start"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Adicionar tarefa
                  </Button>
                </CardHeader>
                <CardContent className="pt-0">
                  <Droppable droppableId={column.id}>
                    {(provided) => (
                      <div
                        {...provided.droppableProps}
                        ref={provided.innerRef}
                        className="space-y-3 min-h-[200px]"
                      >
                        {column.tasks.map((task, index) => (
                          <Draggable key={task.id} draggableId={task.id} index={index}>
                            {(provided) => (
                              <Card
                                ref={provided.innerRef}
                                {...provided.draggableProps}
                                {...provided.dragHandleProps}
                                className="bg-white shadow-sm hover:shadow-md transition-shadow cursor-pointer"
                                onClick={() => handleEditTask(task)}
                              >
                                <CardContent className="p-4">
                                  <div className="space-y-2">
                                    <div className="flex items-start justify-between">
                                      <h4 className="font-medium text-sm">{task.title}</h4>
                                      <Badge 
                                        className={`${getPriorityColor(task.priority)} text-white text-xs`}
                                      >
                                        {getPriorityText(task.priority)}
                                      </Badge>
                                    </div>
                                    
                                    {task.description && (
                                      <p className="text-xs text-muted-foreground line-clamp-2">
                                        {task.description}
                                      </p>
                                    )}
                                    
                                    {task.projectTitle && (
                                      <Badge variant="outline" className="text-xs">
                                        {task.projectTitle}
                                      </Badge>
                                    )}
                                    
                                    {task.subtasks.length > 0 && (
                                      <div className="text-xs text-muted-foreground">
                                        {task.subtasks.filter(sub => sub.completed).length}/
                                        {task.subtasks.length} subtarefas
                                      </div>
                                    )}
                                    
                                    {task.dueDate && (
                                      <div className="text-xs text-muted-foreground">
                                        Prazo: {new Date(task.dueDate).toLocaleDateString("pt-BR")}
                                      </div>
                                    )}
                                  </div>
                                </CardContent>
                              </Card>
                            )}
                          </Draggable>
                        ))}
                        {provided.placeholder}
                      </div>
                    )}
                  </Droppable>
                </CardContent>
              </Card>
            </div>
          ))}
        </div>
      </DragDropContext>

      <KanbanTaskDialog
        isOpen={isTaskDialogOpen}
        onClose={() => setIsTaskDialogOpen(false)}
        onSave={handleSaveTask}
        task={selectedTask}
      />

      <KanbanColumnDialog
        isOpen={isColumnDialogOpen}
        onClose={() => setIsColumnDialogOpen(false)}
        onSave={handleSaveColumn}
        column={editingColumn}
      />
    </div>
  );
}
