"use client";
import { useEffect, useRef, useState } from "react";
import { useBackClose } from "@/lib/useBackClose";
import { Send, Mic, Square, Image as ImageIcon, Check, CheckCheck, ArrowDown, ArrowLeft, Reply, Copy, Pencil, Trash2, X, Plus, Camera } from "lucide-react";
import AudioPlayer from "./AudioPlayer";
import Flame from "./Flame";

const CSS = `
:root{--mine-bg:#d9fdd3;--mine-ink:#1f2937;--mine-accent:#128c7e;--tick:#2b9be6}
[data-theme="dark"]{--mine-bg:#1d4a3a;--mine-ink:#eaf3ee;--mine-accent:#6ee7b7;--tick:#53bdeb}
@keyframes chatFlash{0%,60%{box-shadow:0 0 0 4px color-mix(in srgb,var(--accent) 55%,transparent)}100%{box-shadow:0 0 0 0 transparent}}
.chat-flash{animation:chatFlash 1.6s ease both}
.chat-nosel{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;touch-action:pan-y}
`;

const QUICK = ["❤️", "👍", "😂", "😮", "😢", "🙏"];
const MORE = ["🔥", "🙌", "💡", "📖", "✨", "😍", "🤔", "👏", "🎉", "😇", "💪", "😅"];

const dayOf = (d) => new Date(d).toLocaleDateString("en-CA", { timeZone: "America/Bogota" });
function dayLabel(d) {
  const k = dayOf(d);
  const now = new Date();
  if (k === dayOf(now)) return "Hoy";
  if (k === dayOf(new Date(now.getTime() - 864e5))) return "Ayer";
  return new Date(d).toLocaleDateString("es", { day: "numeric", month: "long", timeZone: "America/Bogota" });
}
const time = (d) => new Date(d).toLocaleTimeString("es", { hour: "2-digit", minute: "2-digit" });
const snippet = (m) => (m.deleted_at ? "Mensaje eliminado" : m.body ? m.body : m.kind === "image" ? "📷 Foto" : m.kind === "audio" ? "🎤 Nota de voz" : "Mensaje");
const isChat = (m) => m.kind === "text" || m.kind === "image" || m.kind === "audio";

function Bubble({ m, first, replied, chips, readUpTo, flash, onMenu, onReply, onJump, onChip, onDouble }) {
  const [dx, setDx] = useState(0);
  const g = useRef({ x: 0, y: 0, lp: null, swiping: false, fired: false, active: false });
  const gone = !!m.deleted_at;

  function down(e) {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const s = g.current;
    s.x = e.clientX;
    s.y = e.clientY;
    s.swiping = false;
    s.fired = false;
    s.active = true;
    clearTimeout(s.lp);
    s.lp = setTimeout(() => {
      if (!s.active || s.swiping) return;
      s.fired = true;
      s.active = false;
      navigator.vibrate?.(15);
      onMenu(m);
    }, 420);
  }
  function move(e) {
    const s = g.current;
    if (!s.active) return;
    const ddx = e.clientX - s.x;
    const ddy = e.clientY - s.y;
    if (!s.swiping && (Math.abs(ddx) > 10 || Math.abs(ddy) > 10)) {
      clearTimeout(s.lp);
      if (Math.abs(ddx) > Math.abs(ddy) && ddx > 0) {
        s.swiping = true;
        try { e.currentTarget.setPointerCapture(e.pointerId); } catch (_) {}
      } else {
        s.active = false;
      }
    }
    if (s.swiping) setDx(Math.max(0, Math.min(ddx, 90)));
  }
  function up() {
    const s = g.current;
    clearTimeout(s.lp);
    if (s.swiping && dx >= 56 && !gone) {
      navigator.vibrate?.(10);
      onReply(m);
    }
    s.swiping = false;
    s.active = false;
    setDx(0);
  }

  return (
    <div id={`msg-${m.id}`} className={`relative flex ${m.mine ? "justify-end" : "justify-start"} ${first ? "mt-2.5" : "mt-0.5"}`} style={{ animation: "riseIn .25s ease both" }}>
      {dx > 14 && (
        <span
          className="absolute left-1 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-surface text-muted shadow-sm"
          style={{ opacity: Math.min(1, dx / 56), transform: `translateY(-50%) scale(${Math.min(1, dx / 56)})`, color: dx >= 56 ? "var(--accent)" : undefined }}
        >
          <Reply size={16} />
        </span>
      )}
      <div
        className="max-w-[84%] min-w-0"
        style={{ transform: dx ? `translateX(${dx}px)` : undefined, transition: dx ? "none" : "transform .2s ease" }}
      >
        <div
          className={`chat-nosel relative rounded-2xl px-3 py-1.5 text-[15px] shadow-sm ${
            m.mine ? (first ? "rounded-tr-md" : "") : `border border-line bg-surface text-ink ${first ? "rounded-tl-md" : ""}`
          } ${flash ? "chat-flash" : ""}`}
          style={m.mine ? { background: "var(--mine-bg)", color: "var(--mine-ink)" } : undefined}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
          onContextMenu={(e) => {
            e.preventDefault();
            if (!g.current.fired) onMenu(m);
          }}
          onClickCapture={(e) => {
            if (g.current.fired || g.current.swiping) {
              e.preventDefault();
              e.stopPropagation();
              g.current.fired = false;
            }
          }}
          onDoubleClick={() => !gone && onDouble(m)}
        >
          {!m.mine && first && <p className="mb-0.5 text-xs font-semibold text-accent">{m.name}</p>}

          {gone ? (
            <p className="flex items-center gap-1.5 py-0.5 text-sm italic opacity-70">🚫 Mensaje eliminado</p>
          ) : (
            <>
              {m.reply_to && (
                <button
                  onClick={() => replied && onJump(replied.id)}
                  className="mb-1 block w-full rounded-lg border-l-4 px-2 py-1 text-left text-xs"
                  style={{ borderColor: replied?.mine ? "var(--mine-accent)" : "var(--accent)", background: "rgba(0,0,0,.07)" }}
                >
                  <span className="block font-semibold" style={{ color: replied?.mine ? "var(--mine-accent)" : "var(--accent)" }}>
                    {replied ? (replied.mine ? "Tú" : replied.name) : "Mensaje"}
                  </span>
                  <span className="line-clamp-2 block opacity-80">{replied ? snippet(replied) : "Mensaje no disponible"}</span>
                </button>
              )}
              {m.kind === "image" && (
                <a href={`/api/files/${m.file}`} target="_blank" rel="noreferrer">
                  <img src={`/api/files/${m.file}`} alt="Foto" draggable={false} className="mb-1 max-h-72 max-w-full rounded-xl" />
                </a>
              )}
              {m.kind === "audio" && <AudioPlayer src={`/api/files/${m.file}`} seed={m.id} dur={m.dur || 0} mine={m.mine} />}
              {m.body && <p className="whitespace-pre-wrap [overflow-wrap:anywhere]">{m.body}</p>}
            </>
          )}

          <div className="-mb-0.5 mt-0.5 flex items-center justify-end gap-1 text-[10px] opacity-70">
            {m.edited_at && !gone && <span>editado</span>}
            <span>{time(m.created_at)}</span>
            {m.mine &&
              !gone &&
              (m.id <= readUpTo ? (
                <span key="r" style={{ color: "var(--tick)", opacity: 1, animation: "pop .35s ease" }}>
                  <CheckCheck size={15} />
                </span>
              ) : (
                <Check size={15} style={{ opacity: 0.6 }} />
              ))}
          </div>
        </div>

        {!gone && chips && chips.length > 0 && (
          <div className={`relative z-[1] -mt-2 flex flex-wrap gap-1 px-2 ${m.mine ? "justify-end" : "justify-start"}`}>
            {chips.map((c) => (
              <button
                key={c.emoji}
                onClick={() => onChip(m, c.emoji)}
                className="flex items-center gap-0.5 rounded-full border bg-surface px-1.5 py-0.5 text-xs shadow-sm"
                style={{ borderColor: c.mine ? "var(--accent)" : "var(--line)", animation: "pop .3s ease" }}
              >
                <span>{c.emoji}</span>
                {c.count > 1 && <span className="text-[10px] text-muted">{c.count}</span>}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function Sheet({ m, mineReact, onClose, onReact, onReply, onCopy, onEdit, onDelete }) {
  const [more, setMore] = useState(false);
  const [confirm, setConfirm] = useState(false);
  useBackClose(true, onClose);
  const canEdit = m.mine && (m.kind === "text" || (m.kind === "image" && m.body));
  const Item = ({ icon: Icon, label, onClick, danger }) => (
    <button onClick={onClick} className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-[15px] hover:bg-line ${danger ? "text-red-600" : ""}`}>
      <Icon size={19} /> {label}
    </button>
  );
  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end" style={{ background: "rgba(0,0,0,.45)" }} onClick={onClose}>
      <div
        onClick={(e) => e.stopPropagation()}
        className="mx-auto w-full max-w-2xl rounded-t-3xl bg-surface p-3"
        style={{ animation: "riseIn .2s ease both", paddingBottom: "calc(0.75rem + env(safe-area-inset-bottom))" }}
      >
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-line" />
        <div className="flex flex-wrap items-center justify-between gap-1 rounded-2xl border border-line px-2 py-1.5">
          {(more ? MORE : QUICK).map((e) => (
            <button
              key={e}
              onClick={() => onReact(e)}
              className="flex h-11 w-11 items-center justify-center rounded-full text-2xl transition active:scale-125"
              style={mineReact === e ? { background: "var(--line)" } : undefined}
            >
              {e}
            </button>
          ))}
          <button onClick={() => setMore((v) => !v)} aria-label="Más emojis" className="flex h-9 w-9 items-center justify-center rounded-full bg-line text-muted">
            {more ? <X size={16} /> : <Plus size={18} />}
          </button>
        </div>

        <p className="mx-1 mt-3 line-clamp-2 rounded-xl bg-bg px-3 py-2 text-xs text-muted">{snippet(m)}</p>

        <div className="mt-2">
          <Item icon={Reply} label="Responder" onClick={onReply} />
          {m.body && <Item icon={Copy} label="Copiar texto" onClick={onCopy} />}
          {canEdit && <Item icon={Pencil} label="Editar" onClick={onEdit} />}
          {m.mine &&
            (confirm ? (
              <div className="flex items-center gap-2 rounded-xl bg-bg px-3 py-2.5 text-sm">
                <span className="flex-1">¿Eliminar para los dos?</span>
                <button onClick={() => setConfirm(false)} className="btn-ghost !px-3 !py-1.5">No</button>
                <button onClick={onDelete} className="btn !bg-red-600 !px-3 !py-1.5 text-white">Eliminar</button>
              </div>
            ) : (
              <Item icon={Trash2} label="Eliminar" danger onClick={() => setConfirm(true)} />
            ))}
        </div>
      </div>
    </div>
  );
}

export default function Chat({ book, chapter, heading, title, onBack }) {
  const [msgs, setMsgs] = useState([]);
  const [reacts, setReacts] = useState({});
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [rec, setRec] = useState(false);
  const [secs, setSecs] = useState(0);
  const [error, setError] = useState("");
  const [readUpTo, setReadUpTo] = useState(0);
  const [party, setParty] = useState(null);
  const [down, setDown] = useState(false);
  const [sheet, setSheet] = useState(null);
  const [replyTo, setReplyTo] = useState(null);
  const [editing, setEditing] = useState(null);
  const [flash, setFlash] = useState(0);
  const lastId = useRef(0);
  const first = useRef(true);
  const stick = useRef(true);
  const box = useRef(null);
  const ta = useRef(null);
  const recorder = useRef(null);
  const chunks = useRef([]);
  const timer = useRef(null);
  const startedAt = useRef(0);
  const fileInput = useRef(null);
  const camInput = useRef(null);
  const stash = useRef(""); // borrador guardado mientras se edita un mensaje
  const draftKey = `chatdraft:${book}:${chapter}`;
  const draftReady = useRef(false);

  // Recuperar el borrador que quedó escrito sin enviar
  useEffect(() => {
    try {
      const d = localStorage.getItem(draftKey);
      if (d) setText(d);
    } catch (e) {}
    draftReady.current = true;
  }, [draftKey]);

  // Guardar el borrador cada vez que cambia (no mientras se edita un mensaje enviado)
  useEffect(() => {
    if (!draftReady.current || editing) return;
    try {
      if (text) localStorage.setItem(draftKey, text);
      else localStorage.removeItem(draftKey);
    } catch (e) {}
  }, [text, editing, draftKey]);

  async function load() {
    try {
      const vis = document.visibilityState === "visible" ? 1 : 0;
      const r = await fetch(
        `/api/messages?book=${book}&chapter=${chapter}&after=${lastId.current}&visible=${vis}`,
        { cache: "no-store" }
      );
      if (!r.ok) return;
      const d = await r.json();
      setReadUpTo(d.readUpTo || 0);

      const grouped = {};
      for (const x of d.reactions || []) {
        const list = (grouped[x.id] = grouped[x.id] || []);
        const f = list.find((c) => c.emoji === x.emoji);
        if (f) {
          f.count++;
          f.mine = f.mine || x.mine;
        } else list.push({ emoji: x.emoji, count: 1, mine: x.mine });
      }
      setReacts(grouped);

      if (d.messages.length) {
        lastId.current = d.messages[d.messages.length - 1].id;
        if (!first.current) {
          const s = d.messages.find((x) => x.kind === "streak");
          if (s) {
            setParty(s.body.replace("🔥 ¡Racha encendida! ", ""));
            setTimeout(() => setParty(null), 4200);
          }
        }
      }
      setMsgs((m) => {
        const ids = new Set(m.map((x) => x.id));
        const merged = [...m, ...d.messages.filter((x) => !ids.has(x.id))];
        const ch = new Map((d.changes || []).map((c) => [c.id, c]));
        return ch.size
          ? merged.map((x) => {
              const c = ch.get(x.id);
              return c ? { ...x, body: c.body, edited_at: c.edited_at, deleted_at: c.deleted_at } : x;
            })
          : merged;
      });
      first.current = false;
    } catch (e) {}
  }

  useEffect(() => {
    load();
    const t = setInterval(load, 4000);
    const onVis = () => document.visibilityState === "visible" && load();
    document.addEventListener("visibilitychange", onVis);
    return () => {
      clearInterval(t);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  useEffect(() => {
    if (stick.current) box.current?.scrollTo({ top: box.current.scrollHeight, behavior: "auto" });
  }, [msgs.length]);

  useEffect(() => {
    const el = ta.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 128) + "px";
  }, [text, rec]);

  function onScroll(e) {
    const el = e.currentTarget;
    const near = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
    stick.current = near;
    setDown((d) => (d === !near ? d : !near));
  }

  function goDown() {
    stick.current = true;
    setDown(false);
    box.current?.scrollTo({ top: box.current.scrollHeight, behavior: "smooth" });
  }

  function onKey(e) {
    if (e.key !== "Enter" || e.shiftKey) return;
    const coarse = window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
    if (coarse) return;
    e.preventDefault();
    send();
  }

  async function send(file, ignoreText, dur) {
    const t = ignoreText ? "" : text.trim();

    if (editing) {
      if (!t) return;
      setBusy(true);
      setError("");
      try {
        const r = await fetch(`/api/messages/${editing.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ body: t }),
        });
        if (!r.ok) {
          const d = await r.json().catch(() => ({}));
          throw new Error(d.error || "No se pudo editar.");
        }
        setMsgs((m) => m.map((x) => (x.id === editing.id ? { ...x, body: t, edited_at: new Date().toISOString() } : x)));
        setEditing(null);
        setText(stash.current);
        stash.current = "";
        load();
      } catch (e) {
        setError(e.message);
      }
      setBusy(false);
      return;
    }

    if (!t && !file) return;
    setBusy(true);
    setError("");
    try {
      const fd = new FormData();
      fd.append("book", book);
      fd.append("chapter", String(chapter));
      if (t) fd.append("text", t);
      if (file) fd.append("file", file);
      if (dur) fd.append("dur", String(dur));
      if (replyTo) fd.append("reply", String(replyTo.id));
      const r = await fetch("/api/messages", { method: "POST", body: fd });
      if (!r.ok) {
        const d = await r.json().catch(() => ({}));
        throw new Error(d.error || "No se pudo enviar.");
      }
      if (!ignoreText) setText("");
      setReplyTo(null);
      stick.current = true;
      await load();
    } catch (e) {
      setError(e.message);
    }
    setBusy(false);
  }

  async function react(m, emoji) {
    setSheet(null);
    // Cambio inmediato en pantalla; el servidor lo confirma en la siguiente carga.
    setReacts((r) => {
      const list = (r[m.id] || []).map((c) => ({ ...c }));
      const mineC = list.find((c) => c.mine);
      const next = [];
      for (const c of list) {
        if (c.mine) {
          c.count--;
          c.mine = false;
        }
        if (c.count > 0) next.push(c);
      }
      if (!mineC || mineC.emoji !== emoji) {
        const f = next.find((c) => c.emoji === emoji);
        if (f) {
          f.count++;
          f.mine = true;
        } else next.push({ emoji, count: 1, mine: true });
      }
      return { ...r, [m.id]: next };
    });
    try {
      await fetch(`/api/messages/${m.id}/react`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ emoji }),
      });
    } catch (e) {}
    load();
  }

  async function remove(m) {
    setSheet(null);
    setMsgs((x) => x.map((y) => (y.id === m.id ? { ...y, deleted_at: new Date().toISOString(), body: null, file: null } : y)));
    try {
      const r = await fetch(`/api/messages/${m.id}`, { method: "DELETE" });
      if (!r.ok) setError("No se pudo eliminar el mensaje.");
    } catch (e) {
      setError("No se pudo eliminar el mensaje.");
    }
    load();
  }

  function jump(id) {
    const el = document.getElementById(`msg-${id}`);
    if (!el) return;
    stick.current = false;
    el.scrollIntoView({ block: "center", behavior: "smooth" });
    setFlash(id);
    setTimeout(() => setFlash(0), 1700);
  }

  function startReply(m) {
    setSheet(null);
    if (editing) {
      setText(stash.current);
      stash.current = "";
    }
    setEditing(null);
    setReplyTo(m);
    setTimeout(() => ta.current?.focus(), 50);
  }

  function startEdit(m) {
    setSheet(null);
    setReplyTo(null);
    if (!editing) stash.current = text;
    setEditing(m);
    setText(m.body || "");
    setTimeout(() => ta.current?.focus(), 50);
  }

  function cancelEdit() {
    setEditing(null);
    setText(stash.current);
    stash.current = "";
  }

  async function startRec() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      chunks.current = [];
      mr.ondataavailable = (e) => e.data.size && chunks.current.push(e.data);
      mr.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const dur = Math.round((Date.now() - startedAt.current) / 1000);
        const type = (mr.mimeType || "audio/webm").split(";")[0];
        const blob = new Blob(chunks.current, { type });
        if (blob.size > 0 && dur >= 1) send(new File([blob], "audio", { type }), true, dur);
      };
      mr.start();
      startedAt.current = Date.now();
      recorder.current = mr;
      setRec(true);
      setSecs(0);
      timer.current = setInterval(() => setSecs((s) => s + 1), 1000);
    } catch (e) {
      setError("No pude acceder al micrófono. Revisa los permisos del navegador.");
    }
  }

  function stopRec() {
    recorder.current?.stop();
    clearInterval(timer.current);
    setRec(false);
  }

  const byId = new Map(msgs.map((x) => [x.id, x]));
  const mmss = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")}`;
  const sheetMine = sheet ? (reacts[sheet.id] || []).find((c) => c.mine)?.emoji : null;

  return (
    <div className="relative mx-auto flex h-full w-full max-w-2xl flex-col bg-bg sm:border-x sm:border-line">
      <style>{CSS}</style>

      <header
        className="flex shrink-0 items-center gap-2 border-b border-line bg-surface px-2 pb-2.5"
        style={{ paddingTop: "calc(0.625rem + env(safe-area-inset-top))" }}
      >
        <button onClick={onBack} aria-label="Volver a la lectura" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full hover:bg-line">
          <ArrowLeft size={22} />
        </button>
        <div
          className="flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded-full text-bg"
          style={{ background: "linear-gradient(135deg, var(--brand), var(--accent))" }}
        >
          <span className="text-[7px] font-medium uppercase leading-none tracking-wider opacity-80">Cap.</span>
          <span className="heading text-base font-semibold leading-none text-bg">{chapter}</span>
        </div>
        <div className="min-w-0 flex-1 leading-tight">
          <p className="truncate font-semibold">{heading}</p>
          <p className="truncate text-xs text-muted">{title}</p>
        </div>
      </header>

      {party && (
        <div
          onClick={() => setParty(null)}
          className="absolute inset-0 z-20 flex flex-col items-center justify-center text-center"
          style={{ background: "color-mix(in srgb, var(--bg) 85%, transparent)", backdropFilter: "blur(3px)" }}
        >
          {Array.from({ length: 14 }, (_, i) => (
            <span
              key={i}
              className="pointer-events-none absolute bottom-10 text-2xl"
              style={{ left: `${(i * 15 + 5) % 92}%`, animation: `floatUp 2.8s ease-out ${i * 0.1}s both` }}
            >
              {["🔥", "✨", "🎉", "⭐"][i % 4]}
            </span>
          ))}
          <div style={{ animation: "celebrate .8s ease both" }}>
            <Flame size={130} a="#f97316" b="#fde047" id="flameParty" />
          </div>
          <p className="heading mt-3 text-3xl font-semibold" style={{ animation: "riseIn .6s ease .3s both" }}>¡Racha encendida!</p>
          <p className="mt-1 text-sm text-muted" style={{ animation: "riseIn .6s ease .5s both" }}>Llevan {party}</p>
        </div>
      )}

      <div
        className="relative min-h-0 flex-1"
        style={{
          background: "color-mix(in srgb, var(--line) 22%, var(--bg))",
          backgroundImage: "radial-gradient(color-mix(in srgb, var(--muted) 16%, transparent) 1px, transparent 1px)",
          backgroundSize: "22px 22px",
        }}
      >
        <div ref={box} onScroll={onScroll} className="h-full overflow-y-auto overscroll-contain px-3 pb-3 pt-2">
          {msgs.length === 0 && (
            <p className="mx-auto mt-16 max-w-xs rounded-2xl bg-surface px-4 py-3 text-center text-sm text-muted shadow-sm">
              Aún no hay mensajes. Escribe lo primero que te llamó la atención del capítulo.
            </p>
          )}
          {msgs.map((m, i) => {
            const prev = msgs[i - 1];
            const showDay = i === 0 || dayOf(m.created_at) !== dayOf(prev.created_at);
            return (
              <div key={m.id}>
                {showDay && (
                  <div className="my-3 text-center">
                    <span className="rounded-full bg-surface px-3 py-1 text-[11px] font-medium text-muted shadow-sm">{dayLabel(m.created_at)}</span>
                  </div>
                )}
                {m.kind === "system" ? (
                  <div className="my-2 text-center">
                    <span className="rounded-full border border-line bg-surface px-3 py-1 text-xs text-muted">{m.body}</span>
                  </div>
                ) : m.kind === "streak" ? (
                  <div className="flex justify-center py-2" style={{ animation: "riseIn .6s ease both" }}>
                    <div
                      className="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold text-white shadow-soft"
                      style={{ background: "linear-gradient(135deg,#f97316,#ec4899)" }}
                    >
                      <Flame size={36} a="#ffffff" b="#fde68a" id={`fs${m.id}`} />
                      <span>{m.body.replace("🔥 ", "")}</span>
                    </div>
                  </div>
                ) : (
                  <Bubble
                    m={m}
                    first={showDay || !prev || !isChat(prev) || prev.user_id !== m.user_id}
                    replied={m.reply_to ? byId.get(m.reply_to) : null}
                    chips={reacts[m.id]}
                    readUpTo={readUpTo}
                    flash={flash === m.id}
                    onMenu={setSheet}
                    onReply={startReply}
                    onJump={jump}
                    onChip={react}
                    onDouble={(x) => react(x, "❤️")}
                  />
                )}
              </div>
            );
          })}
        </div>
        {down && (
          <button
            onClick={goDown}
            aria-label="Ir al final"
            className="absolute bottom-3 right-3 flex h-9 w-9 items-center justify-center rounded-full border border-line bg-surface text-muted shadow-soft"
            style={{ animation: "pop .25s ease" }}
          >
            <ArrowDown size={18} />
          </button>
        )}
      </div>

      {error && <p className="bg-surface px-4 pt-2 text-xs text-red-600">{error}</p>}

      {(replyTo || editing) && (
        <div className="flex shrink-0 items-center gap-3 border-t border-line bg-surface px-3 pt-2">
          <div
            className="min-w-0 flex-1 rounded-lg border-l-4 px-2.5 py-1.5 text-xs"
            style={{ borderColor: "var(--accent)", background: "color-mix(in srgb, var(--line) 40%, transparent)" }}
          >
            <p className="font-semibold text-accent">
              {editing ? "✏️ Editando mensaje" : `Respondiendo a ${replyTo.mine ? "ti" : replyTo.name}`}
            </p>
            <p className="truncate text-muted">{snippet(editing || replyTo)}</p>
          </div>
          <button onClick={() => (editing ? cancelEdit() : setReplyTo(null))} aria-label="Cancelar" className="flex h-8 w-8 items-center justify-center rounded-full text-muted hover:bg-line">
            <X size={18} />
          </button>
        </div>
      )}

      <div
        className="flex shrink-0 items-end gap-2 bg-surface px-3 pt-2.5"
        style={{ paddingBottom: "calc(0.625rem + env(safe-area-inset-bottom))", borderTop: replyTo || editing ? "none" : "1px solid var(--line)" }}
      >
        {rec ? (
          <>
            <span className="flex-1 pl-2 text-sm text-red-600">● Grabando {mmss}</span>
            <button onClick={stopRec} className="btn-primary" aria-label="Detener y enviar">
              <Square size={16} /> Enviar
            </button>
          </>
        ) : (
          <>
            <input
              ref={fileInput}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) send(f);
                e.target.value = "";
              }}
            />
            <input
              ref={camInput}
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) send(f, true);
                e.target.value = "";
              }}
            />
            {!editing && (
              <>
                <button onClick={() => camInput.current?.click()} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-muted hover:bg-line" aria-label="Tomar foto">
                  <Camera size={20} />
                </button>
                <button onClick={() => fileInput.current?.click()} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-muted hover:bg-line" aria-label="Elegir foto de la galería">
                  <ImageIcon size={20} />
                </button>
              </>
            )}
            <textarea
              ref={ta}
              rows={1}
              className="input max-h-32 min-h-[2.75rem] min-w-0 flex-1 resize-none !rounded-3xl !py-2.5 leading-snug"
              placeholder={editing ? "Edita tu mensaje…" : "Escribe un mensaje…"}
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={onKey}
            />
            {text.trim() ? (
              <button onClick={() => send()} disabled={busy} className="btn-primary !h-11 !w-11 shrink-0 !p-0" aria-label={editing ? "Guardar cambios" : "Enviar"}>
                {editing ? <Check size={20} /> : <Send size={18} />}
              </button>
            ) : editing ? (
              <button onClick={cancelEdit} className="btn-ghost !h-11 !w-11 shrink-0 !p-0" aria-label="Cancelar edición">
                <X size={18} />
              </button>
            ) : (
              <button onClick={startRec} disabled={busy} className="btn-primary !h-11 !w-11 shrink-0 !p-0" aria-label="Grabar audio">
                <Mic size={18} />
              </button>
            )}
          </>
        )}
      </div>

      {sheet && (
        <Sheet
          m={sheet}
          mineReact={sheetMine}
          onClose={() => setSheet(null)}
          onReact={(e) => react(sheet, e)}
          onReply={() => startReply(sheet)}
          onCopy={() => {
            navigator.clipboard?.writeText(sheet.body || "").catch(() => {});
            setSheet(null);
          }}
          onEdit={() => startEdit(sheet)}
          onDelete={() => remove(sheet)}
        />
      )}
    </div>
  );
}
