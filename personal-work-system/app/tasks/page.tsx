'use client';

import { Sidebar } from '@/components/sidebar';
import { useTasks } from '../providers';
import { useState } from 'react';
import { Plus, Trash2, Calendar, AlertCircle } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import {
  DndContext,
  DragEndEvent,
  closestCorners,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import TaskCard from '@/components/task-card';

export default function TasksPage() {
  const { tasks, addTask, updateTask, deleteTask } = useTasks();
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'medium' as const,
    dueDate: format(new Date(), 'yyyy-MM-dd'),
  });

  const sensors = useSensors(
    useSensor(PointerSensor, {
      distance: 8,
    })
  );

  const todoTasks = tasks.filter((t) => t.status === 'todo');
  const inProgressTasks = tasks.filter((t) => t.status === 'in-progress');
  const completedTasks = tasks.filter((t) => t.status === 'completed');

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return;

    const taskId = active.id.toString();
    const newStatus = over.id.toString() as 'todo' | 'in-progress' | 'completed';

    updateTask(taskId, { status: newStatus });
  };

  const handleAddTask = () => {
    if (formData.title.trim()) {
      addTask({
        title: formData.title,
        description: formData.description,
        priority: formData.priority,
        dueDate: formData.dueDate,
        status: 'todo',
      });

      setFormData({
        title: '',
        description: '',
        priority: 'medium',
        dueDate: format(new Date(), 'yyyy-MM-dd'),
      });
      setShowForm(false);
    }
  };

  const KanbanColumn = ({
    title,
    tasks: columnTasks,
    columnId,
    color,
  }: {
    title: string;
    tasks: any[];
    columnId: string;
    color: string;
  }) => (
    <div className="bg-card rounded-xl p-6 border border-border/50 flex flex-col h-full">
      <div className="flex items-center gap-3 mb-4">
        <div className={`w-3 h-3 rounded-full ${color}`} />
        <h3 className="font-bold text-foreground">{title}</h3>
        <span className="ml-auto text-xs bg-muted/50 px-2 py-1 rounded text-muted-foreground">
          {columnTasks.length}
        </span>
      </div>

      <SortableContext items={columnTasks.map((t) => t.id)} strategy={() => undefined}>
        <div className="space-y-3 flex-1 overflow-auto">
          {columnTasks.length > 0 ? (
            columnTasks.map((task) => <TaskCard key={task.id} task={task} onDelete={deleteTask} />)
          ) : (
            <div className="flex items-center justify-center py-8 text-muted-foreground text-sm">
              No tasks
            </div>
          )}
        </div>
      </SortableContext>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />

      <main className="flex-1 overflow-auto">
        <div className="p-4 md:p-8">
          {/* Header */}
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground mb-2">Tasks</h1>
              <p className="text-muted-foreground">
                Organize your work with {tasks.length} total tasks
              </p>
            </div>
            <button
              onClick={() => setShowForm(!showForm)}
              className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover-lift font-medium"
            >
              <Plus size={20} />
              New Task
            </button>
          </div>

          {/* Add Task Form */}
          {showForm && (
            <div className="mb-8 bg-card card-shadow rounded-xl p-6 border border-border/50 animate-fade-in">
              <h3 className="font-bold text-foreground mb-4">Create New Task</h3>
              <div className="space-y-4">
                <input
                  type="text"
                  placeholder="Task title..."
                  value={formData.title}
                  onChange={(e) => setFormData((prev) => ({ ...prev, title: e.target.value }))}
                  className="w-full px-4 py-2 border border-border rounded-lg bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />

                <textarea
                  placeholder="Description (optional)..."
                  value={formData.description}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, description: e.target.value }))
                  }
                  rows={3}
                  className="w-full px-4 py-2 border border-border rounded-lg bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                />

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-muted-foreground mb-2">
                      Priority
                    </label>
                    <select
                      value={formData.priority}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          priority: e.target.value as any,
                        }))
                      }
                      className="w-full px-4 py-2 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-muted-foreground mb-2">
                      Due Date
                    </label>
                    <input
                      type="date"
                      value={formData.dueDate}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, dueDate: e.target.value }))
                      }
                      className="w-full px-4 py-2 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                </div>

                <div className="flex gap-3 justify-end pt-2">
                  <button
                    onClick={() => setShowForm(false)}
                    className="px-4 py-2 border border-border rounded-lg text-foreground hover:bg-secondary smooth-transition"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleAddTask}
                    className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover-lift font-medium"
                  >
                    Create Task
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Kanban Board */}
          <DndContext
            sensors={sensors}
            collisionDetection={closestCorners}
            onDragEnd={handleDragEnd}
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 auto-rows-max">
              <KanbanColumn
                title="To Do"
                tasks={todoTasks}
                columnId="todo"
                color="bg-blue-500"
              />
              <KanbanColumn
                title="In Progress"
                tasks={inProgressTasks}
                columnId="in-progress"
                color="bg-yellow-500"
              />
              <KanbanColumn
                title="Completed"
                tasks={completedTasks}
                columnId="completed"
                color="bg-green-500"
              />
            </div>
          </DndContext>
        </div>
      </main>
    </div>
  );
}
