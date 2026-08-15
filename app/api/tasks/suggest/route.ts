import { NextResponse } from "next/server";
import { anthropic } from "@ai-sdk/anthropic";
import { generateText } from "ai";
import { getCurrentUserId } from "@/lib/session";

// EXTRA (IA): genera una descripción breve a partir del título de la tarea.
// Degrada con gracia si no hay ANTHROPIC_API_KEY configurada.
export async function POST(req: Request) {
  const userId = await getCurrentUserId();
  if (!userId) {
    return NextResponse.json({ message: "No autenticado." }, { status: 401 });
  }

  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json(
      { message: "La función de IA no está configurada (falta ANTHROPIC_API_KEY)." },
      { status: 503 }
    );
  }

  let body: { title?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ message: "JSON inválido." }, { status: 400 });
  }

  const title = typeof body.title === "string" ? body.title.trim() : "";
  if (title.length < 3) {
    return NextResponse.json(
      { message: "Escribe un título más descriptivo primero." },
      { status: 422 }
    );
  }

  try {
    const { text } = await generateText({
      model: anthropic("claude-haiku-4-5"),
      system:
        "Eres un asistente de productividad. A partir del título de una tarea, redacta UNA descripción breve, accionable y concreta (máximo 2 frases, en español). No uses viñetas ni comillas; responde solo con la descripción.",
      prompt: `Título de la tarea: "${title}"`,
      maxOutputTokens: 150,
    });

    return NextResponse.json({ description: text.trim() });
  } catch (error) {
    console.error("suggest error:", error);
    return NextResponse.json(
      { message: "No se pudo generar la descripción. Intenta de nuevo." },
      { status: 502 }
    );
  }
}
