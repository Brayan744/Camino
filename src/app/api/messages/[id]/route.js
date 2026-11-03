import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getUser } from "@/lib/auth";

export const dynamic = "force-dynamic";
const bad = (m, s = 400) => NextResponse.json({ error: m }, { status: s });

async function mine(u, id) {
  const p = await db();
  const r = await p.query(
    "select id, kind, user_id, deleted_at from messages where id = $1 and couple_id = $2",
    [id, u.couple_id]
  );
  const m = r.rows[0];
  return { p, m: m && m.user_id === u.id && !m.deleted_at ? m : null };
}

// Editar el texto de un mensaje propio.
export async function PATCH(req, { params }) {
  const u = await getUser();
  if (!u) return bad("No autorizado", 401);
  const id = parseInt(params.id, 10);
  const { body } = await req.json().catch(() => ({}));
  const text = String(body || "").trim().slice(0, 4000);
  if (!text) return bad("El mensaje no puede quedar vacío.");
  const { p, m } = await mine(u, id);
  if (!m) return bad("No puedes editar este mensaje.", 403);
  if (!["text", "image"].includes(m.kind)) return bad("Este mensaje no se puede editar.");
  await p.query("update messages set body = $1, edited_at = now() where id = $2", [text, id]);
  return NextResponse.json({ ok: true });
}

// Eliminar un mensaje propio (queda el aviso «Mensaje eliminado»).
export async function DELETE(req, { params }) {
  const u = await getUser();
  if (!u) return bad("No autorizado", 401);
  const id = parseInt(params.id, 10);
  const { p, m } = await mine(u, id);
  if (!m) return bad("No puedes eliminar este mensaje.", 403);
  await p.query("update messages set deleted_at = now() where id = $1", [id]);
  await p.query("delete from reactions where message_id = $1", [id]);
  return NextResponse.json({ ok: true });
}
