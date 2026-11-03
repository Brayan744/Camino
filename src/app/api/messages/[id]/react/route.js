import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getUser } from "@/lib/auth";
import { pushToPartners } from "@/lib/push";

export const dynamic = "force-dynamic";
const bad = (m, s = 400) => NextResponse.json({ error: m }, { status: s });

// Reaccionar con un emoji. El mismo emoji otra vez lo quita; otro emoji reemplaza el anterior.
export async function POST(req, { params }) {
  const u = await getUser();
  if (!u) return bad("No autorizado", 401);
  const id = parseInt(params.id, 10);
  const { emoji } = await req.json().catch(() => ({}));
  const e = String(emoji || "").trim();
  if (!e || [...e].length > 8) return bad("Emoji inválido");

  const p = await db();
  const r = await p.query(
    "select id, user_id, kind, body, deleted_at, book, chapter from messages where id = $1 and couple_id = $2",
    [id, u.couple_id]
  );
  const m = r.rows[0];
  if (!m || m.deleted_at || !["text", "image", "audio"].includes(m.kind)) return bad("Mensaje no disponible", 404);

  const cur = await p.query("select emoji from reactions where message_id = $1 and user_id = $2", [id, u.id]);
  let on = true;
  if (cur.rowCount && cur.rows[0].emoji === e) {
    await p.query("delete from reactions where message_id = $1 and user_id = $2", [id, u.id]);
    on = false;
  } else {
    await p.query(
      `insert into reactions(message_id, user_id, emoji) values($1,$2,$3)
       on conflict (message_id, user_id) do update set emoji = excluded.emoji, created_at = now()`,
      [id, u.id, e]
    );
  }

  if (on && m.user_id && m.user_id !== u.id) {
    const snip = m.body ? (m.body.length > 60 ? m.body.slice(0, 57) + "…" : m.body) : m.kind === "image" ? "tu foto" : "tu nota de voz";
    pushToPartners(u.couple_id, u.id, {
      kind: "chat",
      title: `${u.name} reaccionó ${e}`,
      body: snip,
      url: `/libro/${m.book}/${m.chapter}?tab=chat`,
      tag: `react-${id}`,
    }).catch(() => {});
  }
  return NextResponse.json({ ok: true, on });
}
