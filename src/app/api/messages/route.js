import { NextResponse } from "next/server";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import crypto from "crypto";
import { db } from "@/lib/db";
import { getUser } from "@/lib/auth";
import { getBook } from "@/lib/content";
import { UPLOAD_DIR, EXT, MAX_BYTES } from "@/lib/files";
import { pushToPartners } from "@/lib/push";
import { maybeLightStreak } from "@/lib/streak";

export const dynamic = "force-dynamic";
const bad = (m, s = 400) => NextResponse.json({ error: m }, { status: s });

function validChapter(book, chapter) {
  const b = getBook(book);
  const n = parseInt(chapter, 10);
  return b && n >= 1 && n <= b.chapters ? n : null;
}

export async function GET(req) {
  const u = await getUser();
  if (!u) return bad("No autorizado", 401);
  const sp = new URL(req.url).searchParams;
  const book = sp.get("book");
  const n = validChapter(book, sp.get("chapter"));
  if (!n) return bad("Capítulo inválido");
  const after = parseInt(sp.get("after") || "0", 10) || 0;
  const visible = sp.get("visible") === "1";
  const p = await db();

  const r = await p.query(
    `select m.id, m.kind, m.body, m.file, m.dur, m.created_at, m.user_id, m.reply_to, m.edited_at, m.deleted_at, u.name
       from messages m left join users u on u.id = m.user_id
      where m.couple_id = $1 and m.book = $2 and m.chapter = $3 and m.id > $4
      order by m.id limit 300`,
    [u.couple_id, book, n, after]
  );

  if (visible) {
    await p.query(
      `update messages set read_at = now()
        where couple_id = $1 and book = $2 and chapter = $3
          and user_id <> $4 and kind in ('text','image','audio') and read_at is null`,
      [u.couple_id, book, n, u.id]
    );
  }

  const ru = await p.query(
    `select coalesce(max(id), 0)::int as id from messages
      where couple_id = $1 and book = $2 and chapter = $3 and user_id = $4 and read_at is not null`,
    [u.couple_id, book, n, u.id]
  );

  // Cambios en mensajes que el cliente ya tiene: editados o eliminados.
  const ch = await p.query(
    `select id, body, edited_at, deleted_at from messages
      where couple_id = $1 and book = $2 and chapter = $3 and (edited_at is not null or deleted_at is not null)`,
    [u.couple_id, book, n]
  );
  // Todas las reacciones del capítulo.
  const rx = await p.query(
    `select x.message_id, x.user_id, x.emoji from reactions x
       join messages m on m.id = x.message_id
      where m.couple_id = $1 and m.book = $2 and m.chapter = $3`,
    [u.couple_id, book, n]
  );

  const mask = (m) => (m.deleted_at ? { ...m, body: null, file: null, dur: null } : m);
  return NextResponse.json({
    messages: r.rows.map((m) => ({ ...mask(m), mine: m.user_id === u.id })),
    readUpTo: ru.rows[0].id,
    changes: ch.rows.map((c) => ({ id: c.id, body: c.deleted_at ? null : c.body, edited_at: c.edited_at, deleted_at: c.deleted_at })),
    reactions: rx.rows.map((x) => ({ id: x.message_id, emoji: x.emoji, mine: x.user_id === u.id })),
  });
}

export async function POST(req) {
  const u = await getUser();
  if (!u) return bad("No autorizado", 401);
  let fd;
  try {
    fd = await req.formData();
  } catch (e) {
    return bad("Datos inválidos");
  }
  const book = String(fd.get("book") || "");
  const n = validChapter(book, fd.get("chapter"));
  if (!n) return bad("Capítulo inválido");
  const b = getBook(book);

  const text = String(fd.get("text") || "").trim().slice(0, 4000);
  const file = fd.get("file");
  const dur = Math.min(Math.max(parseInt(String(fd.get("dur") || "0"), 10) || 0, 0), 3600);
  let kind = "text";
  let name = null;

  if (file && typeof file === "object" && file.size > 0) {
    if (file.size > MAX_BYTES) return bad("El archivo pesa más de 20 MB.");
    const type = String(file.type || "").split(";")[0].toLowerCase();
    const ext = EXT[type];
    if (!ext) return bad("Tipo de archivo no permitido.");
    kind = type.startsWith("image/") ? "image" : "audio";
    name = crypto.randomBytes(16).toString("hex") + "." + ext;
    await mkdir(UPLOAD_DIR, { recursive: true });
    await writeFile(path.join(UPLOAD_DIR, name), Buffer.from(await file.arrayBuffer()));
  }

  if (!text && !name) return bad("Mensaje vacío.");

  const p = await db();

  // Mensaje al que se responde (debe ser de esta pareja y de este capítulo).
  let replyTo = null;
  const rid = parseInt(String(fd.get("reply") || ""), 10);
  if (rid > 0) {
    const ok = await p.query(
      "select id from messages where id = $1 and couple_id = $2 and book = $3 and chapter = $4 and kind in ('text','image','audio')",
      [rid, u.couple_id, book, n]
    );
    if (ok.rowCount) replyTo = rid;
  }

  await p.query(
    "insert into messages(couple_id, book, chapter, user_id, kind, body, file, dur, reply_to) values($1,$2,$3,$4,$5,$6,$7,$8,$9)",
    [u.couple_id, book, n, u.id, kind, text || null, name, kind === "audio" && dur ? dur : null, replyTo]
  );

  const short = text.length > 120 ? text.slice(0, 117) + "…" : text;
  const body = text
    ? (kind === "image" ? "📷 " : "") + short
    : kind === "image"
    ? "📷 Foto"
    : "🎤 Nota de voz";
  await pushToPartners(u.couple_id, u.id, {
    kind: "chat",
    title: `${u.name} · ${b.name} ${n}`,
    body: replyTo ? "↩️ " + body : body,
    url: `/libro/${book}/${n}?tab=chat`,
    tag: `chat-${book}-${n}`,
  }).catch((e) => console.error("push chat:", e.message));

  const lit = await maybeLightStreak(u.couple_id, book, n).catch(() => false);
  return NextResponse.json({ ok: true, lit });
}
