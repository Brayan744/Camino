import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getUser } from "@/lib/auth";
import { getBook } from "@/lib/content";

export const dynamic = "force-dynamic";

// ¿Debo llevar a esta persona a la celebración del libro? Sí, si ya leyó todos sus capítulos,
// escribió en el chat de este capítulo y todavía no ha dejado su calificación.
export async function GET(req) {
  const u = await getUser();
  if (!u) return NextResponse.json({ go: false });
  const { searchParams } = new URL(req.url);
  const slug = searchParams.get("book");
  const chapter = parseInt(searchParams.get("chapter"), 10);
  const b = getBook(slug);
  if (!b || !(chapter >= 1)) return NextResponse.json({ go: false });

  const p = await db();
  const [reads, rated, wrote] = await Promise.all([
    p.query("select count(*)::int as n from reads where user_id=$1 and book=$2", [u.id, slug]),
    p.query("select 1 from book_notes where user_id=$1 and book=$2 and rating > 0", [u.id, slug]),
    p.query(
      "select 1 from messages where user_id=$1 and book=$2 and chapter=$3 and kind in ('text','image','audio') and deleted_at is null limit 1",
      [u.id, slug, chapter]
    ),
  ]);
  const go = reads.rows[0].n >= b.chapters && rated.rowCount === 0 && wrote.rowCount > 0;
  return NextResponse.json({ go, href: `/libro/${slug}/fin` });
}
