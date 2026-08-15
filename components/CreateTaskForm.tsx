"use client";

import { useState } from "react";
import { suggestDescription, type TaskInput } from "@/lib/api-client";
import { fromDateInputValue } from "@/lib/date";
import { TASK_STATUSES, STATUS_META, type TaskStatus } from "@/lib/task-status";

interface CreateTaskFormProps {
  onCreate: (input: TaskInput) => Promise<void>;
}

export function CreateTaskForm({ onCreate }: CreateTaskFormProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [status, setStatus] = useState<TaskStatus>("pendiente");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [suggesting, setSuggesting] = useState(false);

  async function handleSuggest() {
    setError(null);
    setSuggesting(true);
    try {
      const text = await suggestDescription(title);
      setDescription(text);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo sugerir.");
    } finally {
      setSuggesting(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setError(null);
    setSubmitting(true);
    try {
      await onCreate({
        title: title.trim(),
        description: description.trim() || null,
        status,
        dueDate: fromDateInputValue(dueDate),
      });
      // Limpia el formulario tras crear.
      setTitle("");
      setDescription("");
      setDueDate("");
      setStatus("pendiente");
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo crear la tarea.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4"
    >
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="¿Qué necesitas hacer?"
        aria-label="Título de la tarea"
        className="rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/30"
      />

      <div className="relative">
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={2}
          placeholder="Descripción (opcional)"
          aria-label="Descripción"
          className="w-full resize-none rounded-lg border border-border bg-background px-3 py-2 pr-28 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/30"
        />
        <button
          type="button"
          onClick={handleSuggest}
          disabled={suggesting || title.trim().length < 3}
          title="Generar una descripción con IA a partir del título"
          className="absolute right-2 top-2 rounded-md border border-border bg-card px-2 py-1 text-xs transition-colors hover:border-accent disabled:cursor-not-allowed disabled:opacity-50"
        >
          {suggesting ? "Pensando…" : "✨ Sugerir"}
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 text-sm text-muted">
          Estado
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as TaskStatus)}
            className="rounded-lg border border-border bg-background px-2 py-1.5 text-sm text-foreground outline-none focus:border-accent"
          >
            {TASK_STATUSES.map((s) => (
              <option key={s} value={s}>
                {STATUS_META[s].label}
              </option>
            ))}
          </select>
        </label>

        <label className="flex items-center gap-2 text-sm text-muted">
          Vence
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="rounded-lg border border-border bg-background px-2 py-1.5 text-sm text-foreground outline-none focus:border-accent"
          />
        </label>

        <button
          type="submit"
          disabled={submitting || !title.trim()}
          className="ml-auto rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          {submitting ? "Agregando…" : "Agregar tarea"}
        </button>
      </div>

      {error && (
        <p role="alert" className="text-xs text-rose-600 dark:text-rose-400">
          {error}
        </p>
      )}
    </form>
  );
}
