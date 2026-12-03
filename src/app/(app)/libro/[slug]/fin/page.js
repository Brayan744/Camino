import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { getBook, getChapter } from "@/lib/content";
import { loadProgress, bookStates, loadRated } from "@/lib/progress";
import { notesView } from "@/lib/notes";
import { bookRanges, getDisp } from "@/data/dispensations";
import BookRecap from "@/components/BookRecap";
import BookNotes from "@/components/BookNotes";
import Confetti from "@/components/Confetti";
import StatsView from "@/components/StatsView";
import { loadStats } from "@/lib/stats";

export const metadata = { title: "¡Libro terminado! · Camino de la Palabra" };

const fmt = (d) => new Date(d).toLocaleDateString("es", { day: "numeric", month: "long", timeZone: "America/Bogota" });
const dayKey = (d) => new Date(d).toLocaleDateString("en-CA", { timeZone: "America/Bogota" });

export default async function Fin({ params }) {
  const u = await getUser();
  const book = getBook(params.slug);
  if (!book) notFound();

  const rows = await loadProgress(u.couple_id);
  const states = bookStates(rows, await loadRated(u.id));
  const idx = states.findIndex((b) => b.slug === book.slug);
  const p0 = await db();
  const myReads = (
    await p0.query("select count(*)::int as n from reads where user_id=$1 and book=$2", [u.id, book.slug])
  ).rows[0].n;
  // Se puede ver apenas TÚ terminas el libro, aunque tu pareja aún no.
  if (!states[idx].unlocked || myReads < book.chapters) redirect(`/libro/${book.slug}`);
  const both = states[idx].complete;
  const nextBook = states[idx + 1];
  const partnerRow = (
    await p0.query("select name from users where couple_id=$1 and id<>$2 order by id limit 1", [u.couple_id, u.id])
  ).rows[0];

  const mine = rows.filter((r) => r.book === book.slug);
  const first = mine[0]?.done_at || new Date();
  const last = mine[mine.length - 1]?.done_at || new Date();
  const readDays = new Set(mine.map((r) => dayKey(r.done_at))).size;
  const span = first && last ? Math.max(1, Math.round((new Date(dayKey(last)) - new Date(dayKey(first))) / 864e5) + 1) : 1;

  const p = await db();
  const msgs = (
    await p.query(
      "select count(*)::int as n from messages where couple_id=$1 and book=$2 and kind in ('text','image','audio') and deleted_at is null",
      [u.couple_id, book.slug]
    )
  ).rows[0].n;

  const chapters = Array.from({ length: book.chapters }, (_, i) => ({ n: i + 1, ...getChapter(book.slug, i + 1) }));
  const verses = chapters.filter((c) => c.verse);
  const allTerms = [];
  const seen = new Set();
  for (const c of chapters)
    for (const [term, def] of c.terms) {
      if (seen.has(term)) continue;
      seen.add(term);
      allTerms.push({ term, def, n: c.n });
    }
  const step = Math.max(1, Math.floor(allTerms.length / 8));
  const terms = allTerms.filter((_, i) => i % step === 0).slice(0, 8);

  const ranges = bookRanges(book.slug);
  const notes = await notesView(u, u.couple_id, book.slug);
  const stats = await loadStats(u.couple_id, book.slug);

  return (
    <div className="stagger space-y-6">
      <Confetti />

      <div
        className="relative overflow-hidden rounded-xl2 p-7 text-center text-white shadow-soft"
        style={{ background: "linear-gradient(135deg, var(--brand), color-mix(in srgb, var(--brand) 40%, var(--accent)))" }}
      >
        <span
          className="pointer-events-none absolute inset-y-0 w-1/3 -skew-x-12"
          style={{ background: "linear-gradient(90deg, transparent, rgba(255,255,255,.22), transparent)", animation: "shine 3.2s ease-in-out 1s infinite" }}
        />
        <div
          className="mx-auto flex h-24 w-24 items-center justify-center rounded-full text-5xl"
          style={{ background: "rgba(255,255,255,.16)", border: "2px solid rgba(255,255,255,.5)", animation: "celebrate .9s ease both" }}
        >
          {book.emoji}
        </div>
        <p className="mt-4 text-xs font-medium uppercase tracking-[0.25em] opacity-80">Libro completado</p>
        <h1 className="heading mt-1 text-4xl font-semibold !text-white">{both ? `¡Terminaron ${book.name}!` : `¡Terminaste ${book.name}!`}</h1>
        <p className="mt-2 text-sm opacity-90">
          {both
            ? `Del ${fmt(first)} al ${fmt(last)}. Lo leyeron juntos, capítulo a capítulo. 🕊️`
            : `${partnerRow ? partnerRow.name + " aún está terminando. " : ""}Tú ya llegaste al final, ¡qué bueno! 🕊️`}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          [book.chapters, "capítulos leídos"],
          [readDays, readDays === 1 ? "día de lectura" : "días de lectura"],
          [span, span === 1 ? "día de camino" : "días de camino"],
          [msgs, "mensajes en el chat"],
        ].map(([a, b], i) => (
          <div key={b} className="card p-4 text-center" style={{ animation: `riseIn .5s ease ${0.1 * i}s both` }}>
            <p className="heading text-3xl font-semibold text-brand">{a}</p>
            <p className="mt-0.5 text-[11px] text-muted">{b}</p>
          </div>
        ))}
      </div>

      <BookRecap slug={book.slug} />

      <section>
        <h2 className="heading mb-1 text-lg font-semibold">📊 Sus datos de {book.name}</h2>
        <p className="mb-3 text-sm text-muted">Cómo fue su camino por este libro.</p>
        <StatsView s={stats} scope />
        <p className="mt-3 text-center">
          <Link href="/estadisticas" className="text-xs text-accent underline">Ver los datos de todos los libros</Link>
        </p>
      </section>

      {terms.length > 0 && (
        <div className="card p-5">
          <h2 className="heading mb-1 text-lg font-semibold">💡 Palabras que ya conocen</h2>
          <p className="mb-3 text-sm text-muted">Algunos de los términos que fueron aprendiendo en este libro.</p>
          <dl className="space-y-3">
            {terms.map((t) => (
              <div key={t.term}>
                <dt className="text-sm font-semibold text-accent">
                  {t.term} <span className="text-[11px] font-normal text-muted">· cap. {t.n}</span>
                </dt>
                <dd className="text-sm leading-relaxed text-muted">{t.def}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}

      {verses.length > 0 && (
        <details className="card group p-5">
          <summary className="flex cursor-pointer list-none items-center justify-between [&::-webkit-details-marker]:hidden">
            <span>
              <span className="heading block text-lg font-semibold">📖 Versículos que los acompañaron</span>
              <span className="text-xs text-muted">{verses.length} versículos clave · toca para verlos</span>
            </span>
            <span className="text-muted transition-transform group-open:rotate-180">▾</span>
          </summary>
          <div className="mt-4 space-y-3">
            {verses.map((c) => (
              <Link key={c.n} href={`/libro/${book.slug}/${c.n}`} className="block rounded-xl border border-line p-3">
                <p className="text-[11px] text-muted">Capítulo {c.n} · {c.title}</p>
                <p className="mt-1 text-sm italic leading-relaxed">«{c.verse.text}»</p>
                <p className="mt-1 text-xs text-accent">{c.verse.ref} · RVR1960</p>
              </Link>
            ))}
          </div>
        </details>
      )}

      {ranges.length > 0 && (
        <div className="card p-5">
          <h2 className="heading mb-1 text-lg font-semibold">🧭 Por dónde caminaron</h2>
          <p className="mb-3 text-sm text-muted">Las épocas de la historia que recorrieron en este libro.</p>
          <div className="flex flex-wrap gap-2">
            {ranges.map((r) => {
              const d = getDisp(r.id);
              return (
                <Link
                  key={`${r.id}-${r.from}`}
                  href={`/dispensaciones#${d.id}`}
                  className="rounded-full border border-line px-3 py-1.5 text-xs"
                >
                  {d.emoji} {d.name} · {r.from === r.to ? `cap. ${r.from}` : `caps. ${r.from}–${r.to}`}
                </Link>
              );
            })}
          </div>
        </div>
      )}

      <BookNotes
        book={book.slug}
        bookName={book.name}
        mine={notes.mine}
        partner={notes.partner}
        partnerName={notes.partnerName}
        partnerHas={notes.partnerHas}
        required={!!nextBook}
        rated={states[idx].rated}
      />

      <div className="card p-6 text-center">
        {nextBook ? (
          nextBook.unlocked ? (
            <>
              <p className="text-3xl">{nextBook.emoji}</p>
              <h2 className="heading mt-2 text-xl font-semibold">Se desbloqueó {nextBook.name}</h2>
              <p className="mt-1 text-sm text-muted">{nextBook.theme}</p>
              <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:justify-center">
                <Link href={`/libro/${nextBook.slug}`} className="btn-primary">Seguir con {nextBook.name}</Link>
                <Link href={`/repaso/${book.slug}`} className="btn-ghost">Ver el repaso capítulo a capítulo</Link>
              </div>
            </>
          ) : (
            <>
              <p className="text-3xl">🔒</p>
              <h2 className="heading mt-2 text-xl font-semibold">{nextBook.name} te espera</h2>
              <p className="mt-1 text-sm text-muted">
                {!states[idx].rated
                  ? `Para avanzar, primero deja tu calificación de ${book.name} con las estrellas.`
                  : !both
                  ? `${partnerRow ? partnerRow.name : "Tu pareja"} aún debe terminar ${book.name}. Cuando lo hagan los dos, se desbloquea.`
                  : "Ya casi."}
              </p>
              <div className="mt-4">
                <Link href={`/repaso/${book.slug}`} className="btn-ghost">Ver el repaso capítulo a capítulo</Link>
              </div>
            </>
          )
        ) : (
          <>
            <h2 className="heading text-xl font-semibold">Terminaron todo lo disponible</h2>
            <p className="mt-1 text-sm text-muted">Pronto habrá más libros para seguir caminando juntos.</p>
            <div className="mt-4">
              <Link href={`/repaso/${book.slug}`} className="btn-ghost">Ver el repaso capítulo a capítulo</Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
