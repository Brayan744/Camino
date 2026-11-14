import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getUser } from "@/lib/auth";
import { getBook } from "@/lib/content";
import { pushToPartners } from "@/lib/push";

export const dynamic = "force-dynamic";
const bad = (m, s = 400) => NextResponse.json({ error: m }, { status: s });

// Guardar mi nota y calificación de un libro (solo si ya leí todos sus capítulos).
export async function POST(req) {
  const u = await getUser();
  if (!u) return bad("No autorizado", 401);
  const { book, rating, note } = await req.json().catch(() => ({}));
  const b = getBook(book);
  if (!b) return bad("Libro inválido");
  const r = Math.max(0, Math.min(5, parseInt(rating, 10) || 0));
  const text = String(note || "").trim().slice(0, 2000);
  if (!r && !text) return bad("Escribe algo o elige una calificación.");

  const p = await db();
  const read = (
    await p.query("select count(*)::int as n from reads where user_id = $1 and book = $2", [u.id, book])
  ).rows[0].n;
  if (read < b.chapters) return bad("Termina el libro para dejar tu nota.", 403);

  await p.query(
    `insert into book_notes(couple_id, user_id, book, rating, note, updated_at)
     values($1,$2,$3,$4,$5,now())
     on conflict (user_id, book) do update set rating = excluded.rating, note = excluded.note, updated_at = now()`,
    [u.couple_id, u.id, book, r || null, text || null]
  );

  pushToPartners(u.couple_id, u.id, {
    kind: "progress",
    title: `${u.name} dejó su nota sobre ${b.name} ${r ? "⭐".repeat(r) : "📝"}`,
    body: "Guarda la tuya para leer lo que escribió.",
    url: `/libro/${book}/fin`,
    tag: `note-${book}-${u.id}`,
  }).catch(() => {});

  return NextResponse.json({ ok: true });
}
