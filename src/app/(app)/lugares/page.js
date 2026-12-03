import Link from "next/link";
import { getUser } from "@/lib/auth";
import { loadProgress, bookStates, loadRated } from "@/lib/progress";
import Lugares from "@/components/Lugares";

export const metadata = { title: "Lugares · Camino de la Palabra" };

export default async function LugaresPage() {
  const u = await getUser();
  const rows = await loadProgress(u.couple_id);
  const unlocked = Object.fromEntries(bookStates(rows, await loadRated(u.id)).map((b) => [b.slug, b.unlocked]));

  return (
    <div className="stagger space-y-6">
      <div>
        <p className="eyebrow">Lugares y viajes</p>
        <h1 className="heading text-3xl font-semibold">Sigan los pasos de la historia</h1>
        <p className="mt-3 text-muted">
          Elige un viaje y recórrelo en el mapa: verás cada parada, qué pasó allí, cuántos kilómetros había entre un lugar y otro y algún dato curioso. Toca una parada para ir directamente a ella.
        </p>
      </div>
      <Lugares unlocked={unlocked} />
      <p className="text-center text-xs text-muted">
        ¿Prefieres el panorama general? <Link href="/mapa" className="text-accent underline">Ver el mapa del Pentateuco</Link>
      </p>
    </div>
  );
}
