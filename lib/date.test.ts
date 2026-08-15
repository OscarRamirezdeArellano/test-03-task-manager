import { describe, it, expect } from "vitest";
import { isOverdue, toDateInputValue, fromDateInputValue } from "./date";
import type { TaskDTO } from "./tasks";

function makeTask(overrides: Partial<TaskDTO>): TaskDTO {
  return {
    id: "t1",
    title: "Tarea",
    description: null,
    status: "pendiente",
    dueDate: null,
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
    ...overrides,
  };
}

const NOW = new Date("2026-08-14T12:00:00.000Z").getTime();

describe("isOverdue", () => {
  it("es false si no hay fecha límite", () => {
    expect(isOverdue(makeTask({}), NOW)).toBe(false);
  });

  it("es true si la fecha pasó y no está completada", () => {
    const task = makeTask({ dueDate: "2026-08-10T00:00:00.000Z" });
    expect(isOverdue(task, NOW)).toBe(true);
  });

  it("es false si está completada aunque haya pasado la fecha", () => {
    const task = makeTask({
      dueDate: "2026-08-10T00:00:00.000Z",
      status: "completada",
    });
    expect(isOverdue(task, NOW)).toBe(false);
  });

  it("es false si la fecha es futura", () => {
    const task = makeTask({ dueDate: "2026-08-20T00:00:00.000Z" });
    expect(isOverdue(task, NOW)).toBe(false);
  });
});

describe("conversión de fechas de input", () => {
  it("toDateInputValue devuelve YYYY-MM-DD o cadena vacía", () => {
    expect(toDateInputValue(null)).toBe("");
    expect(toDateInputValue("2026-08-20T23:59:59.000Z")).toBe("2026-08-20");
  });

  it("fromDateInputValue devuelve null para cadena vacía y un ISO para una fecha", () => {
    expect(fromDateInputValue("")).toBeNull();
    expect(fromDateInputValue("2026-08-20")).toMatch(/^2026-08-20T/);
  });
});
