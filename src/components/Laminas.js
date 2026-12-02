"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useBackClose } from "@/lib/useBackClose";
import Link from "next/link";
import { X, ChevronLeft, ChevronRight, ChevronDown, ZoomIn, ZoomOut, Image as ImageIcon } from "lucide-react";

export default function Laminas({ slug, data }) {
  const [open, setOpen] = useState(null); // índice abierto
  const [zoom, setZoom] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [atEnd, setAtEnd] = useState(false);
  const scroller = useRef(null);
  const textRef = useRef(null);
  const items = data.items;

  const onScroll = (e) => {
    const el = e.currentTarget;
    setScrolled(el.scrollTop > 24);
    setAtEnd(el.scrollHeight - el.scrollTop - el.clientHeight < 40);
  };
  const toText = () => textRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });

  useBackClose(open != null, () => setOpen(null));

  const go = useCallback(
    (d) => {
      setZoom(false);
      setScrolled(false);
      setAtEnd(false);
      scroller.current?.scrollTo({ top: 0 });
      setOpen((i) => (i == null ? i : (i + d + items.length) % items.length));
    },
    [items.length]
  );

  useEffect(() => {
    if (open == null) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, go]);

  const it = open != null ? items[open] : null;

  return (
    <section>
      <div className="mb-1 flex items-center gap-2">
        <ImageIcon size={20} className="text-accent" />
        <h2 className="heading text-xl font-semibold">{data.titulo}</h2>
      </div>
      <p className="mb-4 text-sm text-muted">{data.intro}</p>

      <div className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2">
        {items.map((x, i) => (
          <button
            key={x.id}
            onClick={() => {
              setZoom(false);
              setScrolled(false);
              setAtEnd(false);
              setOpen(i);
            }}
            className="card group w-[78%] shrink-0 snap-start overflow-hidden text-left transition active:scale-[.98] sm:w-[46%]"
          >
            <div className="relative aspect-[16/9] overflow-hidden bg-line">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={x.img} alt={x.alt} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
              <span className="absolute left-2 top-2 rounded-full bg-black/60 px-2.5 py-1 text-[10px] font-medium text-white backdrop-blur">
                {x.ref}
              </span>
              <span className="absolute bottom-2 right-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur">
                <ZoomIn size={14} />
              </span>
            </div>
            <div className="p-3.5">
              <p className="heading text-base font-semibold leading-snug">{x.title}</p>
              <p className="mt-1 line-clamp-2 text-xs text-muted">{x.lead}</p>
            </div>
          </button>
        ))}
      </div>
      <p className="mt-1 text-[11px] text-muted">Desliza para ver más · toca una lámina para ampliarla y leer lo importante.</p>

      {it &&
        createPortal(
        <div className="fixed inset-0 z-[100] flex flex-col bg-bg" style={{ animation: "riseIn .25s ease both" }} role="dialog" aria-modal="true">
          <div className="flex shrink-0 items-center justify-between gap-2 border-b border-line px-3 py-2.5">
            <div className="min-w-0">
              <p className="text-[11px] text-muted">{it.ref} · {open + 1} de {items.length}</p>
              <p className="heading truncate text-base font-semibold">{it.title}</p>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <button onClick={() => setZoom((z) => !z)} aria-label={zoom ? "Alejar" : "Acercar"} className="flex h-10 w-10 items-center justify-center rounded-full text-muted hover:bg-line">
                {zoom ? <ZoomOut size={20} /> : <ZoomIn size={20} />}
              </button>
              <button onClick={() => setOpen(null)} aria-label="Cerrar" className="flex h-10 w-10 items-center justify-center rounded-full text-muted hover:bg-line">
                <X size={22} />
              </button>
            </div>
          </div>

          <div className="relative min-h-0 flex-1">
          <div ref={scroller} onScroll={onScroll} className="h-full overflow-y-auto">
            <div className={`relative bg-black ${zoom ? "overflow-auto" : ""}`} style={zoom ? { maxHeight: "70vh" } : undefined}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={it.img}
                alt={it.alt}
                onClick={() => setZoom((z) => !z)}
                className={`block cursor-zoom-in select-none ${zoom ? "max-w-none cursor-zoom-out" : "mx-auto max-h-[32vh] w-full object-contain"}`}
                style={zoom ? { width: "230%" } : undefined}
                draggable={false}
              />
              {!zoom && (
                <>
                  <button onClick={() => go(-1)} aria-label="Anterior" className="absolute left-2 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur">
                    <ChevronLeft size={22} />
                  </button>
                  <button onClick={() => go(1)} aria-label="Siguiente" className="absolute right-2 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur">
                    <ChevronRight size={22} />
                  </button>
                </>
              )}
            </div>

            <button
              onClick={toText}
              className="flex w-full items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-bg"
              style={{ background: "var(--accent)" }}
            >
              <ChevronDown size={18} style={{ animation: "bob 1.4s ease-in-out infinite" }} />
              Desliza hacia abajo: {it.points.length} datos importantes
              <ChevronDown size={18} style={{ animation: "bob 1.4s ease-in-out infinite" }} />
            </button>

            <div ref={textRef} className="mx-auto max-w-2xl scroll-mt-2 space-y-4 px-4 py-5">
              <p className="text-sm leading-relaxed text-muted">{it.lead}</p>

              <div>
                <h3 className="eyebrow mb-2">Lo importante</h3>
                <ul className="space-y-2.5">
                  {it.points.map(([h, t]) => (
                    <li key={h} className="rounded-xl border border-line p-3">
                      <p className="text-sm font-semibold text-accent">{h}</p>
                      <p className="mt-0.5 text-sm leading-relaxed">{t}</p>
                    </li>
                  ))}
                </ul>
              </div>

              <div
                className="rounded-xl border-l-4 p-4"
                style={{ borderLeftColor: "var(--accent)", background: "color-mix(in srgb, var(--accent) 12%, var(--surface))" }}
              >
                <p className="text-xs font-semibold uppercase tracking-wider text-accent">💡 La idea clave</p>
                <p className="mt-1 text-sm leading-relaxed">{it.key}</p>
              </div>

              <div className="rounded-xl border border-line p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted">💬 Para conversar en pareja</p>
                <p className="mt-1 text-sm leading-relaxed">{it.talk}</p>
              </div>

              <Link href={`/libro/${slug}/${it.chapter}`} className="btn-primary w-full" onClick={() => { window.__skipBack = true; setOpen(null); }}>
                Ir al capítulo {it.chapter}
              </Link>
              <p className="pb-4 text-center text-[11px] text-muted">{data.nota}</p>
            </div>
          </div>

          {!scrolled && !atEnd && !zoom && (
            <>
              <div
                className="pointer-events-none absolute inset-x-0 bottom-0 h-20"
                style={{ background: "linear-gradient(to top, var(--bg), transparent)" }}
              />
              <button
                onClick={toText}
                aria-label="Leer más"
                className="absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-bg shadow-soft"
                style={{ background: "var(--accent)", animation: "bob 1.4s ease-in-out infinite" }}
              >
                Leer más <ChevronDown size={16} />
              </button>
            </>
          )}
          </div>
        </div>,
        document.body
      )}
    </section>
  );
}
