import { describe, it, expect } from "vitest";
import {
  registerSchema,
  taskCreateSchema,
  taskUpdateSchema,
} from "./validation";

describe("registerSchema", () => {
  it("acepta un registro válido y normaliza el email", () => {
    const r = registerSchema.safeParse({
      name: "Ada",
      email: "ADA@Example.com",
      password: "supersecret",
    });
    expect(r.success).toBe(true);
    if (r.success) expect(r.data.email).toBe("ada@example.com");
  });

  it("rechaza contraseñas cortas", () => {
    const r = registerSchema.safeParse({ email: "a@b.com", password: "123" });
    expect(r.success).toBe(false);
  });

  it("rechaza emails inválidos", () => {
    const r = registerSchema.safeParse({ email: "no-email", password: "12345678" });
    expect(r.success).toBe(false);
  });
});

describe("taskCreateSchema", () => {
  it("requiere título", () => {
    expect(taskCreateSchema.safeParse({ title: "" }).success).toBe(false);
  });

  it("aplica estado por defecto 'pendiente'", () => {
    const r = taskCreateSchema.safeParse({ title: "Comprar pan" });
    expect(r.success).toBe(true);
    if (r.success) expect(r.data.status).toBe("pendiente");
  });

  it("rechaza estados inválidos", () => {
    const r = taskCreateSchema.safeParse({ title: "x", status: "urgente" });
    expect(r.success).toBe(false);
  });

  it("acepta dueDate ISO y también cadena vacía (→ null)", () => {
    const iso = taskCreateSchema.safeParse({
      title: "x",
      dueDate: "2026-08-20T23:59:59.000Z",
    });
    expect(iso.success).toBe(true);
    const empty = taskCreateSchema.safeParse({ title: "x", dueDate: "" });
    expect(empty.success).toBe(true);
    if (empty.success) expect(empty.data.dueDate).toBeNull();
  });
});

describe("taskUpdateSchema", () => {
  it("rechaza un patch vacío", () => {
    expect(taskUpdateSchema.safeParse({}).success).toBe(false);
  });

  it("acepta actualizar solo el estado", () => {
    const r = taskUpdateSchema.safeParse({ status: "completada" });
    expect(r.success).toBe(true);
  });
});
