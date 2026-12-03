"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Star, Lock, Pencil } from "lucide-react";

const PROMPTS = ["Lo que más me gustó: ", "Lo que aprendí: ", "Lo que me costó: ", "Lo que quiero recordar: "];

function Stars({ value, onPick, size = 26 }) {
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((i) => {
        const on = i <= value;
        const star = (
          <Star
            size={size}
            fill={on ? "var(--accent)" : "none"}
            stroke={on ? "var(--accent)" : "var(--muted)"}
            strokeWidth={1.8}
            style={on ? { animation: "pop .3s ease" } : undefined}
          />
        );
        return onPick ? (
          <button key={i} type="button" onClick={() => onPick(value === i ? 0 : i)} aria-label={`${i} estrellas`} className="p-0.5 transition active:scale-90">
            {star}
          </button>
        ) : (
          <span key={i}>{star}</span>
        );
      })}
    </div>
  );
}

export default function BookNotes({ book, bookName, mine, partner, partnerName, partnerHas, required = false, rated = true }) {
  const router = useRouter();
  const [editing, setEditing] = useState(!mine);
  const [rating, setRating] = useState(mine?.rating || 0);
  const [note, setNote] = useState(mine?.note || "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function save() {
    if (required && !rating) {
      setError("Elige tu calificación con las estrellas para poder avanzar.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const r = await fetch("/api/book-notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ book, rating, note }),
      });
      if (!r.ok) {
        const d = await r.json().catch(() => ({}));
        throw new Error(d.error || "No se pudo guardar.");
      }
      setEditing(false);
      router.refresh();
    } catch (e) {
      setError(e.message);
    }
    setBusy(false);
  }

  return (
    <div className="card space-y-4 p-5">
      <div>
        <h2 className="heading text-xl font-semibold">📝 ¿Qué les pareció {bookName}?</h2>
        <p className="mt-1 text-sm text-muted">
          Cada uno deja su nota. {partnerName ? `La de ${partnerName} se muestra cuando guardes la tuya.` : ""}
        </p>
        {required && !rated && (
          <p className="mt-2 rounded-lg bg-bg px-3 py-2 text-xs font-medium text-accent">⭐ La calificación es necesaria para desbloquear el siguiente libro.</p>
        )}
      </div>

      {editing ? (
        <div className="space-y-3">
          <div>
            <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted">Tu calificación</p>
            <Stars value={rating} onPick={setRating} />
          </div>
          <div className="flex flex-wrap gap-2">
            {PROMPTS.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setNote((n) => (n && !n.endsWith("\n") ? n + "\n" : n) + p)}
                className="rounded-full border border-line px-3 py-1 text-xs text-muted hover:bg-line"
              >
                + {p.replace(": ", "")}
              </button>
            ))}
          </div>
          <textarea
            className="input min-h-[7rem] resize-y leading-relaxed"
            placeholder="Escribe con libertad cómo te pareció el libro, qué te llamó la atención o qué te dejó."
            value={note}
            maxLength={2000}
            onChange={(e) => setNote(e.target.value)}
          />
          {error && <p className="text-xs text-red-600">{error}</p>}
          <div className="flex gap-2">
            <button onClick={save} disabled={busy || (!rating && !note.trim())} className="btn-primary flex-1 disabled:opacity-50">
              {busy ? "Guardando…" : "Guardar mi nota"}
            </button>
            {mine && (
              <button
                onClick={() => {
                  setEditing(false);
                  setRating(mine.rating);
                  setNote(mine.note);
                }}
                className="btn-ghost"
              >
                Cancelar
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-line p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-semibold">Tu nota</p>
            <button onClick={() => setEditing(true)} className="flex items-center gap-1 text-xs text-muted">
              <Pencil size={13} /> Editar
            </button>
          </div>
          {mine?.rating > 0 && <div className="mt-2"><Stars value={mine.rating} size={20} /></div>}
          {mine?.note && <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed">{mine.note}</p>}
        </div>
      )}

      {!editing && partnerName && (
        partner ? (
          <div className="rounded-xl p-4" style={{ background: "color-mix(in srgb, var(--accent) 10%, var(--surface))", animation: "riseIn .4s ease both" }}>
            <p className="text-sm font-semibold">Nota de {partner.name}</p>
            {partner.rating > 0 && <div className="mt-2"><Stars value={partner.rating} size={20} /></div>}
            {partner.note && <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed">{partner.note}</p>}
          </div>
        ) : partnerHas ? (
          <p className="flex items-center gap-2 rounded-xl bg-bg px-4 py-3 text-sm text-muted">
            <Lock size={15} /> {partnerName} ya dejó su nota. Guarda la tuya para leerla.
          </p>
        ) : (
          <p className="rounded-xl bg-bg px-4 py-3 text-sm text-muted">{partnerName} aún no deja su nota de este libro.</p>
        )
      )}
    </div>
  );
}
