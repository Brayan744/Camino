"use client";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useBackClose } from "@/lib/useBackClose";
import { useRouter } from "next/navigation";
import { MessageCircle, AlertTriangle } from "lucide-react";

function Chip({ name, ok }) {
  return (
    <div className="flex items-center gap-2 rounded-xl border border-line bg-surface p-2.5 text-sm">
      <span
        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold"
        style={ok ? { background: "#16a34a", color: "#fff" } : { border: "1.5px dashed var(--muted)", color: "var(--muted)" }}
      >
        {ok ? "✓" : ""}
      </span>
      <span className="min-w-0 leading-tight">
        <span className="block truncate font-medium">{name}</span>
        <span className="block text-[11px] text-muted">{ok ? "Ya leyó" : "Pendiente"}</span>
      </span>
    </div>
  );
}

export default function ReadButton({ book, chapter, done, meToday, partnerToday, partnerDone, lit }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [burst, setBurst] = useState(false);
  const [ask, setAsk] = useState(false);
  useBackClose(ask, () => setAsk(false));

  useEffect(() => {
    if (!ask) return;
    const onKey = (e) => e.key === "Escape" && setAsk(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [ask]);

  // Desmarcar pide confirmación para evitar toques accidentales
  function onTap() {
    if (done) setAsk(true);
    else toggle();
  }

  async function toggle() {
    setAsk(false);
    setBusy(true);
    try {
      const r = await fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ book, chapter, done: !done }),
      });
      const d = await r.json().catch(() => ({}));
      if (r.ok && !done) {
        setBurst(true);
        setTimeout(() => setBurst(false), 1700);
      }
      // Al completar el último capítulo del libro, los dos van a la celebración.
      if (r.ok && d.bookDone) {
        router.push(`/libro/${book}/fin`);
        return;
      }
      router.refresh();
    } catch (e) {}
    setBusy(false);
  }

  let hint = null;
  if (!done && partnerDone && partnerToday)
    hint = { icon: "👀", text: `${partnerToday.name} ya leyó este capítulo. ¡Te toca marcar el tuyo cuando lo termines!` };
  else if (lit) hint = { icon: "🔥", text: "¡La racha de hoy ya está encendida!" };
  else if (meToday.marked && !meToday.wrote)
    hint = { icon: "💬", text: "Ya leíste lo necesario hoy. Ahora escribe en el chat de uno de los capítulos que leíste.", action: true };
  else if (meToday.marked && meToday.wrote && partnerToday)
    hint = {
      icon: "⏳",
      text: `Ya cumpliste tu parte de hoy. Falta que ${partnerToday.name} ${!partnerToday.marked ? `lea (${partnerToday.count || 0}/${partnerToday.need || 2} capítulos) y escriba` : "escriba en el chat"}.`,
    };
  else if (!meToday.marked && (meToday.count || 0) > 0)
    hint = { icon: "📖", text: `Llevas ${meToday.count} de ${meToday.need} capítulos de hoy. Lee ${meToday.need - meToday.count} más y escribe en el chat para la racha.` };
  else if (!meToday.marked)
    hint = { icon: "📖", text: `Para la racha de hoy: cada uno lee ${meToday.need || 2} capítulos, los marca y escribe en su chat.` };

  return (
    <div className="space-y-3">
      <div className="relative">
        {burst &&
          Array.from({ length: 12 }, (_, i) => (
            <span
              key={i}
              className="pointer-events-none absolute text-xl"
              style={{ left: `${(i * 8 + 6) % 92}%`, bottom: 14, animation: `floatUp 1.5s ease-out ${i * 0.06}s both` }}
            >
              {["✨", "⭐", "🌟", "📖"][i % 4]}
            </span>
          ))}
        <button
          onClick={onTap}
          disabled={busy}
          className="w-full rounded-xl2 p-4 text-left shadow-soft transition active:scale-[.98]"
          style={
            done
              ? { background: "linear-gradient(135deg,#16a34a,#84cc16)", color: "#fff" }
              : { background: "linear-gradient(135deg,var(--brand),color-mix(in srgb, var(--brand) 55%, var(--accent)))", color: "var(--bg)" }
          }
        >
          <span className="flex items-center gap-4">
            <span
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full"
              style={{ background: "rgba(255,255,255,.2)", border: "2px solid rgba(255,255,255,.6)" }}
            >
              {done ? (
                <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12.5l4.5 4.5L19 7.5" strokeDasharray="24" style={{ animation: "checkDraw .5s ease both" }} />
                </svg>
              ) : (
                <span className="h-5 w-5 rounded-full border-2 border-current opacity-80" />
              )}
            </span>
            <span>
              <span className="heading block text-lg font-semibold">{done ? "¡Capítulo leído!" : "Marcar como leído"}</span>
              <span className="block text-xs opacity-85">{done ? "Toca para deshacer" : "Toca cuando termines de leerlo"}</span>
            </span>
          </span>
        </button>
      </div>

      {ask &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] flex items-end justify-center bg-black/55 p-4 sm:items-center"
            style={{ animation: "riseIn .2s ease both" }}
            onClick={() => setAsk(false)}
            role="dialog"
            aria-modal="true"
          >
            <div className="w-full max-w-sm rounded-xl2 bg-surface p-5 shadow-soft" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full" style={{ background: "color-mix(in srgb, #f59e0b 20%, transparent)", color: "#d97706" }}>
                  <AlertTriangle size={22} />
                </span>
                <h3 className="heading text-lg font-semibold leading-snug">¿Seguro que quieres marcarlo como no leído?</h3>
              </div>
              <p className="mt-3 text-sm text-muted">
                Se quitará tu lectura de este capítulo{partnerToday ? ` y ${partnerToday.name} dejará de verlo como completado por los dos` : ""}. Si ya habían encendido la racha de hoy, no se pierde.
              </p>
              <div className="mt-5 flex gap-2">
                <button onClick={() => setAsk(false)} className="btn-ghost flex-1">Cancelar</button>
                <button onClick={toggle} className="btn flex-1 text-white" style={{ background: "#dc2626" }}>Sí, desmarcar</button>
              </div>
            </div>
          </div>,
          document.body
        )}

      <div className="grid grid-cols-2 gap-2">
        <Chip name="Tú" ok={done} />
        {partnerToday && <Chip name={partnerToday.name} ok={!!partnerDone} />}
      </div>

      {hint && (
        <div className="card flex items-start gap-3 p-3.5 text-sm">
          <span className="text-xl leading-none">{hint.icon}</span>
          <div className="flex-1">
            <p className="text-muted">{hint.text}</p>
            {hint.action && (
              <button onClick={() => window.dispatchEvent(new Event("open-chat"))} className="btn-primary mt-2 !px-4 !py-2">
                <MessageCircle size={16} /> Ir al chat
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}