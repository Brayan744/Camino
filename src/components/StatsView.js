import Link from "next/link";
import { WEEKDAYS } from "@/lib/stats";

const hourLabel = (h) => {
  if (h == null) return "—";
  const x = h % 12 === 0 ? 12 : h % 12;
  return `${x} ${h < 12 ? "a. m." : "p. m."}`;
};
const minLabel = (m) => {
  if (m == null) return "—";
  const h = Math.floor(m / 60);
  const mm = String(m % 60).padStart(2, "0");
  const x = h % 12 === 0 ? 12 : h % 12;
  return `${x}:${mm} ${h < 12 ? "a. m." : "p. m."}`;
};
const gapLabel = (h) => {
  if (h == null) return null;
  if (h < 1) return `${Math.max(1, Math.round(h * 60))} min`;
  if (h < 48) return `${Math.round(h)} h`;
  return `${Math.round(h / 24)} días`;
};
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

function Box({ title, sub, children }) {
  return (
    <div className="card p-5">
      <h2 className="heading text-lg font-semibold">{title}</h2>
      {sub && <p className="mb-3 mt-0.5 text-xs text-muted">{sub}</p>}
      {!sub && <div className="mb-3" />}
      {children}
    </div>
  );
}

function Podium({ items, empty, tone }) {
  if (!items.length) return <p className="text-sm text-muted">{empty}</p>;
  const medals = ["🥇", "🥈", "🥉"];
  return (
    <ol className="space-y-2">
      {items.map((c, i) => (
        <li key={`${c.book}-${c.chapter}`}>
          <Link
            href={`/libro/${c.book}/${c.chapter}`}
            className="flex items-center gap-3 rounded-xl border border-line px-3 py-2.5 transition hover:opacity-90"
          >
            <span className="text-xl">{tone === "low" ? ["🌱", "🌱", "🌱"][i] : medals[i]}</span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold">{c.name} {c.chapter}</span>
              <span className="block truncate text-xs text-muted">{c.title}</span>
            </span>
            <span className="text-right">
              <span className="heading block text-lg font-semibold text-brand">{c.n}</span>
              <span className="block text-[10px] text-muted">{c.n === 1 ? "mensaje" : "mensajes"}</span>
            </span>
          </Link>
        </li>
      ))}
    </ol>
  );
}

export default function StatsView({ s, scope }) {
  if (s.empty) {
    return (
      <div className="card p-6 text-center">
        <p className="text-3xl">📊</p>
        <p className="heading mt-2 text-lg font-semibold">Aún no hay datos {scope ? "de este libro" : ""}</p>
        <p className="mt-1 text-sm text-muted">Cuando lean y conversen, aquí aparecerán sus hábitos.</p>
      </div>
    );
  }

  const maxH = Math.max(...s.hours, 1);
  const maxD = Math.max(...s.days, 1);
  const [a, b] = s.people;
  const firstLeader = s.compared > 0 ? [...s.people].sort((x, y) => y.first - x.first)[0] : null;
  const tied = firstLeader && s.people.length > 1 && s.people.every((p) => p.first === firstLeader.first);
  const gap = gapLabel(s.medianGapHours);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-3 gap-3">
        {[
          [s.chaptersTogether, "capítulos juntos"],
          [s.messages, "mensajes"],
          [s.peakHour != null ? hourLabel(s.peakHour) : "—", "hora más activa"],
        ].map(([v, l]) => (
          <div key={l} className="card p-3 text-center">
            <p className="heading text-xl font-semibold text-brand">{v}</p>
            <p className="mt-0.5 text-[11px] text-muted">{l}</p>
          </div>
        ))}
      </div>

      <Box
        title="⚡ ¿Quién lee primero?"
        sub={s.compared ? `Sobre ${s.compared} ${s.compared === 1 ? "capítulo leído" : "capítulos leídos"} por los dos.` : null}
      >
        {s.compared === 0 ? (
          <p className="text-sm text-muted">Todavía no hay capítulos leídos por ambos.</p>
        ) : (
          <>
            <p className="text-sm">
              {tied ? (
                <>Van <span className="font-semibold">empatados</span>: cada uno ha llegado primero las mismas veces.</>
              ) : (
                <>
                  <span className="font-semibold text-accent">{firstLeader.name}</span> suele llegar primero
                  ({firstLeader.first} de {s.compared}).
                </>
              )}
            </p>
            <div className="mt-3 space-y-2">
              {s.people.map((p) => (
                <div key={p.id}>
                  <div className="flex justify-between text-xs">
                    <span>{p.name}</span>
                    <span className="text-muted">{p.first} {p.first === 1 ? "vez" : "veces"}</span>
                  </div>
                  <div className="mt-1 h-2 overflow-hidden rounded-full bg-line">
                    <div className="h-full rounded-full bg-accent" style={{ width: `${(p.first / s.compared) * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
            {gap && <p className="mt-3 text-xs text-muted">Normalmente el segundo lee unas {gap} después.</p>}
          </>
        )}
      </Box>

      <Box title="💬 Capítulos más comentados" sub="Top 3 con más mensajes en el chat.">
        <Podium items={s.most} empty="Aún no hay mensajes en los capítulos." />
      </Box>

      <Box title="🤫 Capítulos más silenciosos" sub="Los que menos conversación tuvieron.">
        <Podium items={s.least} empty="Aún no hay capítulos completados." tone="low" />
        {s.leastTies > 0 && <p className="mt-2 text-xs text-muted">…y {s.leastTies} más con la misma cantidad.</p>}
      </Box>

      <Box title="🕐 Horas más concurridas" sub="Lecturas y mensajes por hora del día (hora de Colombia).">
        <div className="flex h-28 items-end gap-[3px]">
          {s.hours.map((n, h) => (
            <div key={h} className="flex flex-1 flex-col items-center justify-end" title={`${hourLabel(h)}: ${n}`}>
              <div
                className="w-full rounded-t"
                style={{
                  height: `${Math.max(n ? 6 : 2, (n / maxH) * 100)}%`,
                  background: h === s.peakHour ? "var(--accent)" : "var(--brand)",
                  opacity: n ? (h === s.peakHour ? 1 : 0.55) : 0.2,
                }}
              />
            </div>
          ))}
        </div>
        <div className="mt-1 flex justify-between text-[10px] text-muted">
          <span>12 a. m.</span><span>6 a. m.</span><span>12 p. m.</span><span>6 p. m.</span><span>11 p. m.</span>
        </div>
        <p className="mt-3 text-sm">
          Su hora favorita es <span className="font-semibold text-accent">{hourLabel(s.peakHour)}</span>
          {s.peakDay != null && <> y el día más activo es el <span className="font-semibold">{WEEKDAYS[s.peakDay]}</span></>}.
        </p>
      </Box>

      <Box title="📅 Por día de la semana">
        <div className="flex h-24 items-end gap-2">
          {s.days.map((n, i) => (
            <div key={i} className="flex flex-1 flex-col items-center justify-end gap-1">
              <div
                className="w-full rounded-t"
                style={{
                  height: `${Math.max(n ? 8 : 3, (n / maxD) * 100)}%`,
                  background: i === s.peakDay ? "var(--accent)" : "var(--brand)",
                  opacity: n ? (i === s.peakDay ? 1 : 0.55) : 0.2,
                }}
              />
            </div>
          ))}
        </div>
        <div className="mt-1 flex gap-2 text-center text-[10px] text-muted">
          {WEEKDAYS.map((d) => <span key={d} className="flex-1">{cap(d).slice(0, 3)}</span>)}
        </div>
      </Box>

      <Box title="👥 Cada uno" sub="Hora típica de lectura = el promedio de cuándo marcan sus capítulos.">
        <div className="grid gap-3 sm:grid-cols-2">
          {s.people.map((p) => (
            <div key={p.id} className="rounded-xl border border-line p-4">
              <p className="heading text-lg font-semibold">{p.name}</p>
              <dl className="mt-2 space-y-1.5 text-sm">
                {[
                  ["Capítulos leídos", p.reads],
                  ["Hora típica de lectura", minLabel(p.typical)],
                  ["Hora más activa", hourLabel(p.peak)],
                  ["Mensajes", `${p.messages} (${p.text} 💬 · ${p.image} 📷 · ${p.audio} 🎙️)`],
                  ["Reacciones dadas", p.reactions],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-3">
                    <dt className="text-muted">{k}</dt>
                    <dd className="text-right font-medium">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
        {a && b && a.messages + b.messages > 0 && (
          <p className="mt-3 text-xs text-muted">
            {a.messages === b.messages
              ? "Hablan exactamente lo mismo. 🫶"
              : `${(a.messages > b.messages ? a : b).name} escribe más en el chat.`}
          </p>
        )}
      </Box>
    </div>
  );
}
