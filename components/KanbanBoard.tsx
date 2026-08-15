"use client";

import { useState } from "react";
import type { TaskDTO } from "@/lib/tasks";
import { TASK_STATUSES, STATUS_META, type TaskStatus } from "@/lib/task-status";
import { TaskCard } from "./TaskCard";

interface KanbanBoardProps {
  tasks: TaskDTO[];
  onEdit: (task: TaskDTO) => void;
  onDelete: (id: string) => void;
  onStatusChange: (id: string, status: TaskStatus) => void;
}

export function KanbanBoard({
  tasks,
  onEdit,
  onDelete,
  onStatusChange,
}: KanbanBoardProps) {
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragOverColumn, setDragOverColumn] = useState<TaskStatus | null>(null);

  function handleDrop(status: TaskStatus) {
    setDragOverColumn(null);
    if (draggingId) {
      onStatusChange(draggingId, status);
      setDraggingId(null);
    }
  }

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      {TASK_STATUSES.map((status) => {
        const columnTasks = tasks.filter((t) => t.status === status);
        const isOver = dragOverColumn === status;

        return (
          <section
            key={status}
            onDragOver={(e) => {
              e.preventDefault();
              e.dataTransfer.dropEffect = "move";
              setDragOverColumn(status);
            }}
            onDragLeave={(e) => {
              // Solo limpia si el cursor sale realmente de la columna.
              if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                setDragOverColumn(null);
              }
            }}
            onDrop={() => handleDrop(status)}
            className={`flex flex-col gap-3 rounded-2xl border p-3 transition-colors ${
              isOver
                ? "border-accent bg-accent/5"
                : "border-border bg-background/40"
            }`}
          >
            <header className="flex items-center gap-2 px-1">
              <span
                className={`h-2 w-2 rounded-full ${STATUS_META[status].dot}`}
                aria-hidden
              />
              <h2 className="text-sm font-semibold">
                {STATUS_META[status].label}
              </h2>
              <span className="ml-auto text-xs text-muted">
                {columnTasks.length}
              </span>
            </header>

            <div className="flex min-h-24 flex-col gap-2">
              {columnTasks.length === 0 ? (
                <p className="rounded-lg border border-dashed border-border py-6 text-center text-xs text-muted">
                  Arrastra tareas aquí
                </p>
              ) : (
                columnTasks.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onEdit={onEdit}
                    onDelete={onDelete}
                    onStatusChange={onStatusChange}
                    onDragStart={setDraggingId}
                  />
                ))
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}
