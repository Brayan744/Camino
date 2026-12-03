import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Check, Trophy } from "lucide-react";
import { getUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { notesView } from "@/lib/notes";
import BookNotes from "@/components/BookNotes";
import BookRecap from "@/components/BookRecap";
import { getBook, getChapter } from "@/lib/content";
import { loadProgress, bookStates, loadReads, loadUnread, loadRated } from "@/lib/progress";
import { bookRanges, getDisp, DISPENSATIONS } from "@/data/dispensations";
import ProgressBar from "@/components/ProgressBar";
import UnreadBadge from "@/components/UnreadBadge";
import Laminas from "@/components/Laminas";
import { getLaminas } from "@/data/laminas";

export default async function Libro({ params }) {
  const u = await getUser();
  const book = getBook(params.slug);
  if (!book) notFound();
  const [rows, reads, unread] = await Promise.all([
    loadProgress(u.couple_id),
    loadReads(u.couple_id),
    loadUnread(u.couple_id, u.id),
  ]);
  const states = bookStates(rows, await loadRated(u.id));
  const idx = states.findIndex((b) => b.slug === book.slug);
  const st = states[idx];
  if (!st.unlocked) redirect("/inicio");

  const done = new Set(rows.filter((r) => r.book === book.slug).map((r) => r.chapter));
  const mine = new Set(reads.filter((r) => r.book === book.slug && r.user_id === u.id).map((r) => r.chapter));
  const unreadMap = {};
  for (const x of unread) if (x.book === book.slug) unreadMap[x.chapter] = x.n;
  let next = 1;
  while (done.has(next)) next++;
  const hasNext = next <= book.chapters;
  const nextTitle = hasNext ? getChapter(book.slug, next).title : null;
  const nextBook = states[idx + 1];
  const ranges = bookRanges(book.slug);
  const laminas = getLaminas(book.slug);

  // Capítulos que mi pareja ya leyó y yo todavía no he marcado
  const pool = await db();
  const partner = (
    await pool.query("select id, name from users where couple_id = $1 and id <> $2 order by id limit 1", [u.couple_id, u.id])
  ).rows[0];
  const partnerReads = new Set(
    partner ? reads.filter((r) => r.book === book.slug && r.user_id === partner.id).map((r) => r.chapter) : []
  );
  const waiting = [];
  for (let n = 1; n <= book.chapters; n++) if (partnerReads.has(n) && !mine.has(n) && !done.has(n)) waiting.push(n);
  const initial = partner ? partner.name.trim().charAt(0).toUpperCase() : "";
  const finishedMine = mine.size >= book.chapters;
  const notes = finishedMine ? await notesView(u, u.couple_id, book.slug) : null;

  return (
    <div className="stagger space-y-6">
      <div>
        <p className="eyebrow">{book.theme}</p>
        <h1 className="heading text-4xl font-semibold">{book.emoji} {book.name}</h1>
        <p className="mt-3 text-muted">{book.intro}</p>
      </div>

      <div className="card p-5">
        <h2 className="heading mb-2 text-lg font-semibold">Qué buscar al leerlo</h2>
        <ul className="list-disc space-y-1 pl-5 text-sm text-muted">
          {book.look.map((l) => <li key={l}>{l}</li>)}
        </ul>
      </div>

      {laminas && <Laminas slug={book.slug} data={laminas} />}

      {ranges.length > 0 && (
        <div className="card p-5">
          <h2 className="heading mb-1 text-lg font-semibold">📍 En qué época de la historia estamos</h2>
          <p className="mb-3 text-sm text-muted">
            {ranges.length === 1
              ? "Todo este libro ocurre dentro de la misma dispensación."
              : "Este libro atraviesa varias dispensaciones. Verán el cambio de etapa en medio de la lectura."}
          </p>
          <div className="space-y-2">
            {ranges.map((r) => {
              const d = getDisp(r.id);
              return (
                <Link
                  key={`${r.id}-${r.from}`}
                  href={`/dispensaciones#${d.id}`}
                  className="flex items-center gap-3 rounded-xl border border-line px-3 py-2.5 transition hover:opacity-90"
                >
                  <span className="text-xl">{d.emoji}</span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold">{d.name}</p>
                    <p className="text-xs text-muted">
                      {r.from === r.to ? `Capítulo ${r.from}` : `Capítulos ${r.from}–${r.to}`} · dispensación {d.n} de {DISPENSATIONS.length}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      )}

      <div>
        <div className="mb-2 flex items-baseline justify-between">
          <h2 className="heading text-xl font-semibold">Capítulos</h2>
          <span className="text-sm text-muted">{st.done} de {book.chapters}</span>
        </div>
        <ProgressBar value={st.done} total={book.chapters} />
        {hasNext && (
          <p className="mt-3 text-sm text-muted">
            Van en el <span className="font-semibold text-ink">capítulo {next}</span>: {nextTitle}
          </p>
        )}

        {waiting.length > 0 && partner && (
          <div
            className="mt-4 rounded-xl border-l-4 p-4"
            style={{
              borderLeftColor: "var(--accent)",
              background: "color-mix(in srgb, var(--accent) 12%, var(--surface))",
              animation: "riseIn .4s ease both",
            }}
          >
            <p className="text-sm font-semibold">
              👀 {partner.name} ya {waiting.length === 1 ? "leyó el capítulo" : "leyó los capítulos"}{" "}
              {waiting.length <= 4 ? waiting.join(", ") : `${waiting.slice(0, 4).join(", ")} y ${waiting.length - 4} más`}
            </p>
            <p className="mt-0.5 text-xs text-muted">¡Te toca! Léelos y márcalos para ir al mismo paso.</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {waiting.slice(0, 8).map((n) => (
                <Link key={n} href={`/libro/${book.slug}/${n}`} className="rounded-full bg-brand px-3 py-1 text-xs font-medium text-bg">
                  Cap. {n}
                </Link>
              ))}
            </div>
          </div>
        )}

        <div className="mt-4 grid grid-cols-5 gap-2.5 sm:grid-cols-8">
          {Array.from({ length: book.chapters }, (_, i) => i + 1).map((n) => {
            const isDone = done.has(n);
            const isNext = hasNext && n === next;
            const partial = !isDone && mine.has(n);
            const wait = waiting.includes(n);
            const cls = isDone
              ? "border-transparent bg-accent text-bg"
              : isNext
              ? "border-transparent bg-brand text-bg"
              : partial
              ? "border-accent bg-surface text-accent"
              : wait
              ? "border-dashed border-accent text-ink"
              : "border-line bg-surface text-ink";
            return (
              <Link
                key={n}
                href={`/libro/${book.slug}/${n}`}
                className={`relative flex aspect-square items-center justify-center rounded-xl border text-sm font-semibold transition active:scale-95 ${cls}`}
                style={
                  isNext
                    ? { animation: "ringPulse 2s ease-out infinite" }
                    : wait
                    ? { background: "color-mix(in srgb, var(--accent) 16%, var(--surface))", animation: "pulseRing 2.2s ease-in-out infinite" }
                    : undefined
                }
              >
                <span className="leading-none">{n}</span>
                {isDone && (
                  <span className="absolute -bottom-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-surface text-accent" style={{ boxShadow: "0 0 0 1px var(--line)" }}>
                    <Check size={10} strokeWidth={3.5} />
                  </span>
                )}
                {wait && (
                  <span
                    className="absolute -left-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-brand text-[10px] font-bold leading-none text-bg"
                    style={{ border: "2px solid var(--surface)" }}
                    title={`${partner.name} ya lo leyó`}
                  >
                    {initial}
                  </span>
                )}
                <UnreadBadge n={unreadMap[n]} className="-right-1.5 -top-1.5" />
              </Link>
            );
          })}
        </div>

        <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-muted">
          <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-accent" /> Completado por los dos</span>
          <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-brand" /> Siguiente</span>
          <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded border border-accent" /> Solo tú lo marcaste</span>
          {partner && (
            <span className="flex items-center gap-1.5">
              <span className="flex h-3.5 w-3.5 items-center justify-center rounded-full bg-brand text-[8px] font-bold text-bg">{initial}</span> {partner.name} ya lo leyó y a ti te falta
            </span>
          )}
          <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-full bg-red-500" /> Mensaje sin leer</span>
        </div>
      </div>

      <BookRecap slug={book.slug} show={st.complete} />

      {st.complete && (
        <div
          className="relative overflow-hidden rounded-xl2 p-6 text-center text-white shadow-soft"
          style={{ background: "linear-gradient(135deg, var(--brand), color-mix(in srgb, var(--brand) 40%, var(--accent)))" }}
        >
          <span
            className="pointer-events-none absolute inset-y-0 w-1/3 -skew-x-12"
            style={{ background: "linear-gradient(90deg, transparent, rgba(255,255,255,.22), transparent)", animation: "shine 3.2s ease-in-out 1s infinite" }}
          />
          <Trophy className="mx-auto" size={30} />
          <h3 className="heading mt-2 text-2xl font-semibold !text-white">¡Terminaron {book.name}!</h3>
          <p className="mt-1 text-sm opacity-90">Vean su celebración, lo que aprendieron y dejen su nota del libro.{nextBook && !nextBook.unlocked ? " Tu calificación desbloquea el siguiente libro." : ""}</p>
          <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:justify-center">
            <Link href={`/libro/${book.slug}/fin`} className="btn bg-white !text-[#2d3a6b]">🎉 Ver la celebración</Link>
            <Link href={`/repaso/${book.slug}`} className="btn border border-white/50 text-white">Ver repaso</Link>
            {nextBook && nextBook.unlocked && <Link href={`/libro/${nextBook.slug}`} className="btn border border-white/50 text-white">Seguir con {nextBook.name}</Link>}
          </div>
        </div>
      )}

      {finishedMine && !st.complete && (
        <Link href={`/libro/${book.slug}/fin`} className="card block p-4 text-center text-sm font-semibold text-accent">
          🎉 ¡Ya terminaste {book.name}! Ver tu celebración y dejar tu calificación
        </Link>
      )}

      {notes && !st.complete && (
        <BookNotes
          book={book.slug}
          bookName={book.name}
          mine={notes.mine}
          partner={notes.partner}
          partnerName={notes.partnerName}
          partnerHas={notes.partnerHas}
          required={!!nextBook}
          rated={st.rated}
        />
      )}
    </div>
  );
}
