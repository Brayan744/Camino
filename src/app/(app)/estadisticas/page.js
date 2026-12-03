import Link from "next/link";
import { getUser } from "@/lib/auth";
import { getBook } from "@/lib/content";
import { loadProgress, bookStates, loadRated } from "@/lib/progress";
import { loadStats } from "@/lib/stats";
import StatsView from "@/components/StatsView";

export const metadata = { title: "Sus datos · Camino de la Palabra" };

export default async function Estadisticas({ searchParams }) {
  const u = await getUser();
  const rows = await loadProgress(u.couple_id);
  const states = bookStates(rows, await loadRated(u.id)).filter((b) => b.unlocked);
  const slug = typeof searchParams?.libro === "string" ? searchParams.libro : null;
  const book = slug && states.some((b) => b.slug === slug) ? getBook(slug) : null;
  const s = await loadStats(u.couple_id, book ? book.slug : null);

  const chip = (active) =>
    `shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
      active ? "border-transparent bg-brand text-bg" : "border-line bg-surface text-ink"
    }`;

  return (
    <div className="stagger space-y-6">
      <div>
        <p className="eyebrow">Estadísticas</p>
        <h1 className="heading text-3xl font-semibold">📊 Sus datos</h1>
        <p className="mt-2 text-sm text-muted">Cómo caminan juntos: cuándo leen, de qué hablan y quién se adelanta.</p>
      </div>

      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
        <Link href="/estadisticas" className={chip(!book)}>Todos</Link>
        {states.map((b) => (
          <Link key={b.slug} href={`/estadisticas?libro=${b.slug}`} className={chip(book?.slug === b.slug)}>
            {b.emoji} {b.name}
          </Link>
        ))}
      </div>

      <StatsView s={s} scope={!!book} />
    </div>
  );
}
