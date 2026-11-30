"use client";
import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { Check, ShieldCheck, X, ChevronLeft, ChevronRight } from "lucide-react";

const SAVER = "#38bdf8";
const MONTHS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const WD = ["L", "M", "M", "J", "V", "S", "D"];
const pad = (n) => String(n).padStart(2, "0");
const key = (y, m, d) => `${y}-${pad(m + 1)}-${pad(d)}`;
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const dias = (n) => (n === 1 ? "día" : "días");

export default function StreakCalendar({ history, tier, count, best, onClose }) {
  const t = history.t;
  const [ty, tm] = [parseInt(t.slice(0, 4), 10), parseInt(t.slice(5, 7), 10) - 1];
  const [fy, fm] = history.first ? [parseInt(history.first.slice(0, 4), 10), parseInt(history.first.slice(5, 7), 10) - 1] : [ty, tm];
  const [off, setOff] = useState(0); // 0 = mes actual, -1 = anterior…
  const [sel, setSel] = useState(null);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  const idx = ty * 12 + tm + off;
  const y = Math.floor(idx / 12);
  const m = idx % 12;
  const minIdx = fy * 12 + fm;
  const canPrev = idx > minIdx;
  const canNext = off < 0;

  const first = new Date(Date.UTC(y, m, 1)).getUTCDay(); // 0 = domingo
  const lead = (first + 6) % 7; // semana desde lunes
  const total = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();

  const totals = useMemo(() => {
    const read = Object.keys(history.read).length;
    const saved = Object.keys(history.saved).length;
    return { read, saved };
  }, [history]);

  const stateOf = (k) => {
    if (history.read[k]) return "read";
    if (history.saved[k]) return "saved";
    if (k === t) return "today";
    if (k > t) return "future";
    if (!history.first || k < history.first) return "none";
    return "missed";
  };

  const cells = [];
  for (let i = 0; i < lead; i++) cells.push(null);
  for (let d = 1; d <= total; d++) cells.push(d);

  let detail = null;
  if (sel) {
    const st = stateOf(sel);
    const label = cap(new Date(sel + "T12:00:00-05:00").toLocaleDateString("es", { weekday: "long", day: "numeric", month: "long", timeZone: "America/Bogota" }));
    const who = history.read[sel] || [];
    detail =
      st === "read"
        ? `${label}: ${who.length === 1 ? "leyó " + who[0] : "leyeron " + who.join(" y ")} ✓`
        : st === "saved"
        ? `${label}: se usó el salvarracha de ${history.saved[sel]} 🛡️`
        : st === "today"
        ? "Hoy: aún falta completar la racha."
        : st === "missed"
        ? `${label}: ese día no se completó la racha.`
        : `${label}: todavía no habían empezado.`;
  }

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center bg-black/55 sm:items-center"
      style={{ animation: "riseIn .2s ease both" }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="flex max-h-[92vh] w-full max-w-md flex-col overflow-hidden rounded-t-3xl bg-surface shadow-soft sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 pb-2 pt-4">
          <div>
            <p className="eyebrow">Calendario de la racha</p>
            <p className="heading text-xl font-semibold">{count} {dias(count)} seguidos</p>
          </div>
          <button onClick={onClose} aria-label="Cerrar" className="flex h-10 w-10 items-center justify-center rounded-full text-muted hover:bg-line">
            <X size={22} />
          </button>
        </div>

        <div className="overflow-y-auto px-5 pb-6">
          <div className="grid grid-cols-3 gap-2 py-2 text-center">
            {[
              [totals.read, "días leídos"],
              [totals.saved, "salvarrachas usados"],
              [best, "mejor racha"],
            ].map(([v, l]) => (
              <div key={l} className="rounded-xl border border-line p-2.5">
                <p className="heading text-xl font-semibold" style={{ color: tier.a }}>{v}</p>
                <p className="text-[10px] leading-tight text-muted">{l}</p>
              </div>
            ))}
          </div>

          <div className="mt-2 flex items-center justify-between">
            <button onClick={() => { setOff(off - 1); setSel(null); }} disabled={!canPrev} aria-label="Mes anterior" className="flex h-9 w-9 items-center justify-center rounded-full text-muted hover:bg-line disabled:opacity-30">
              <ChevronLeft size={20} />
            </button>
            <p className="heading text-base font-semibold">{cap(MONTHS[m])} {y}</p>
            <button onClick={() => { setOff(off + 1); setSel(null); }} disabled={!canNext} aria-label="Mes siguiente" className="flex h-9 w-9 items-center justify-center rounded-full text-muted hover:bg-line disabled:opacity-30">
              <ChevronRight size={20} />
            </button>
          </div>

          <div className="mt-2 grid grid-cols-7 gap-1.5 text-center">
            {WD.map((w, i) => (
              <span key={i} className="pb-1 text-[11px] font-medium uppercase text-muted">{w}</span>
            ))}
            {cells.map((d, i) => {
              if (!d) return <span key={`b${i}`} />;
              const k = key(y, m, d);
              const st = stateOf(k);
              let style = {};
              let inner = <span className="text-xs">{d}</span>;
              if (st === "read") {
                style = { background: `linear-gradient(135deg, ${tier.a}, ${tier.b})`, color: "#fff" };
                inner = <Check size={16} strokeWidth={3} />;
              } else if (st === "saved") {
                style = { background: SAVER, color: "#fff" };
                inner = <ShieldCheck size={16} />;
              } else if (st === "today") {
                style = { border: `2px dashed ${tier.a}`, color: tier.a };
              } else if (st === "missed") {
                style = { background: "var(--line)", color: "var(--muted)" };
              } else {
                style = { color: "var(--muted)", opacity: 0.5 };
              }
              return (
                <button
                  key={k}
                  onClick={() => setSel(sel === k ? null : k)}
                  className="relative flex aspect-square items-center justify-center rounded-full transition active:scale-90"
                  style={{ ...style, ...(sel === k ? { outline: `2px solid ${tier.a}`, outlineOffset: 2 } : {}) }}
                  aria-label={`${d} de ${MONTHS[m]}`}
                >
                  {inner}
                  {(st === "read" || st === "saved") && (
                    <span className="absolute bottom-0.5 right-1 text-[8px] font-bold leading-none opacity-90">{d}</span>
                  )}
                </button>
              );
            })}
          </div>

          <p className="mt-3 min-h-[2.25rem] text-center text-xs text-muted">{detail || "Toca un día para ver quién leyó."}</p>

          <div className="mt-2 flex flex-wrap justify-center gap-x-4 gap-y-1.5 border-t border-line pt-3 text-[11px] text-muted">
            <span className="flex items-center gap-1.5"><span className="flex h-4 w-4 items-center justify-center rounded-full text-white" style={{ background: `linear-gradient(135deg, ${tier.a}, ${tier.b})` }}><Check size={10} strokeWidth={3} /></span> Leyeron</span>
            <span className="flex items-center gap-1.5"><span className="flex h-4 w-4 items-center justify-center rounded-full text-white" style={{ background: SAVER }}><ShieldCheck size={10} /></span> Salvarracha</span>
            <span className="flex items-center gap-1.5"><span className="h-4 w-4 rounded-full" style={{ background: "var(--line)" }} /> No se cumplió</span>
            <span className="flex items-center gap-1.5"><span className="h-4 w-4 rounded-full" style={{ border: `2px dashed ${tier.a}` }} /> Hoy</span>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
