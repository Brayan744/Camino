"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Play, Pause, ZoomIn, ZoomOut, Lightbulb, Footprints, MapPin } from "lucide-react";
import { SEAS, LANDS, LAKES, RIVERS, LABELS } from "@/data/geo";

const W = 1000;
const RAD = Math.PI / 180;
const ZOOMS = [1, 1.8, 2.8];
const KM_DAY = 25; // distancia aproximada que una caravana avanza por día

function haversine(a, b) {
  const dLat = (b[1] - a[1]) * RAD;
  const dLon = (b[0] - a[0]) * RAD;
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(a[1] * RAD) * Math.cos(b[1] * RAD) * Math.sin(dLon / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(x));
}

function build(j) {
  const { w, e, s, n } = j.bounds;
  const cos = Math.cos(((n + s) / 2) * RAD);
  const k = W / ((e - w) * cos);
  const H = Math.round((n - s) * k);
  const P = (lon, lat) => [(lon - w) * cos * k, (n - lat) * k];

  const pts = [];
  const stopLen = [];
  const legKm = [];
  const stopXY = [];
  let L = 0;
  let prev = null;
  let prevGeo = null;
  j.stops.forEach((st, i) => {
    const chain = i === 0 ? [[st.lon, st.lat]] : [...(st.via || []), [st.lon, st.lat]];
    let leg = 0;
    for (const g of chain) {
      const [x, y] = P(g[0], g[1]);
      if (prev) {
        L += Math.hypot(x - prev[0], y - prev[1]);
        leg += haversine(prevGeo, g);
      }
      pts.push({ x, y, len: L });
      prev = [x, y];
      prevGeo = g;
    }
    stopLen.push(L);
    legKm.push(leg);
    stopXY.push(P(st.lon, st.lat));
  });

  const poly = (arr) => arr.map(([lo, la]) => P(lo, la).map((v) => v.toFixed(1)).join(",")).join(" ");
  const inside = (lo, la) => lo >= w && lo <= e && la >= s && la <= n;
  const step = e - w > 9 ? 2 : 1;
  const grid = { lons: [], lats: [] };
  for (let lo = Math.ceil(w / step) * step; lo <= e; lo += step) grid.lons.push(lo);
  for (let la = Math.ceil(s / step) * step; la <= n; la += step) grid.lats.push(la);

  const pointAt = (t) => {
    if (t <= 0) return pts[0];
    for (let i = 1; i < pts.length; i++) {
      if (t <= pts[i].len) {
        const a = pts[i - 1];
        const b = pts[i];
        const f = b.len === a.len ? 0 : (t - a.len) / (b.len - a.len);
        return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f };
      }
    }
    return pts[pts.length - 1];
  };

  return {
    H, P, L, pts, stopLen, legKm, stopXY, pointAt, poly, inside, grid,
    path: pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" "),
    totalKm: legKm.reduce((a, b) => a + b, 0),
  };
}

const OFFS = {
  r: { dx: 24, dy: 9, a: "start" },
  l: { dx: -24, dy: 9, a: "end" },
  t: { dx: 0, dy: -26, a: "middle" },
  b: { dx: 0, dy: 42, a: "middle" },
};

export default function JourneyMap({ journey: j, unlocked }) {
  const geo = useMemo(() => build(j), [j]);
  const last = j.stops.length - 1;

  const [t, setT] = useState(0);
  const [target, setTarget] = useState(0);
  const [auto, setAuto] = useState(false);
  const [paused, setPaused] = useState(false);
  const [sel, setSel] = useState(null);
  const [z, setZ] = useState(0);
  const tRef = useRef(0);
  const wrap = useRef(null);

  const atRest = Math.abs(t - geo.stopLen[target]) < 0.5;
  let cur = 0;
  geo.stopLen.forEach((len, i) => {
    if (t >= len - 0.5) cur = i;
  });

  // Animación del viaje hacia la parada «target»
  useEffect(() => {
    if (paused) return;
    const goal = geo.stopLen[target];
    if (Math.abs(tRef.current - goal) < 0.5) return;
    const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      tRef.current = goal;
      setT(goal);
      return;
    }
    let raf;
    let prev = performance.now();
    const speed = geo.L / (j.stops.length * 3.2);
    const step = (now) => {
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      const dir = Math.sign(goal - tRef.current);
      let nt = tRef.current + dir * speed * dt * (dir < 0 ? 2.2 : 1);
      if ((dir > 0 && nt >= goal) || (dir < 0 && nt <= goal)) nt = goal;
      tRef.current = nt;
      setT(nt);
      if (nt !== goal) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, paused, geo, j.stops.length]);

  // Reproducción automática: espera un momento en cada parada y sigue
  useEffect(() => {
    if (!auto || !atRest || paused) return;
    if (target >= last) {
      setAuto(false);
      return;
    }
    const id = setTimeout(() => setTarget((x) => Math.min(last, x + 1)), 2800);
    return () => clearTimeout(id);
  }, [auto, atRest, target, paused, last]);

  // Con zoom, la vista sigue al viajero
  const me = geo.pointAt(t);
  useEffect(() => {
    const el = wrap.current;
    if (!el || z === 0) return;
    const fx = (sel ? geo.P(sel.lon, sel.lat)[0] : me.x) / W;
    const fy = (sel ? geo.P(sel.lon, sel.lat)[1] : me.y) / geo.H;
    el.scrollTo({ left: fx * el.scrollWidth - el.clientWidth / 2, top: fy * el.scrollHeight - el.clientHeight / 2, behavior: "auto" });
  }, [z, Math.round(me.x / 12), Math.round(me.y / 12), sel]);

  function go(i) {
    setSel(null);
    setAuto(false);
    setPaused(false);
    setTarget(Math.max(0, Math.min(last, i)));
  }
  function prevStop() {
    go(atRest ? target - 1 : cur);
  }
  function nextStop() {
    go(atRest ? target + 1 : Math.min(last, target + 1));
  }
  function play() {
    setSel(null);
    if (auto && !paused) {
      setPaused(true);
      return;
    }
    if (paused) {
      setPaused(false);
      return;
    }
    setAuto(true);
    if (atRest && cur >= last) {
      tRef.current = 0;
      setT(0);
      setTarget(1);
    } else setTarget(Math.min(last, atRest ? cur + 1 : target));
  }

  const stop = j.stops[cur];
  const info = sel || stop;
  const moving = !atRest && !sel;
  const km = Math.round(geo.totalKm / 10) * 10;
  const days = Math.max(1, Math.round(geo.totalKm / KM_DAY));
  const legKm = !sel && cur > 0 ? Math.round(geo.legKm[cur]) : 0;
  const legDays = legKm ? Math.max(1, Math.round(legKm / KM_DAY)) : 0;
  const playing = auto && !paused;
  const fs = j.bounds.e - j.bounds.w <= 7 ? 24 : 27;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-2">
        {[
          [String(j.stops.length), "paradas"],
          [`≈ ${km.toLocaleString("es")}`, "km en total"],
          [`≈ ${days}`, `días a pie*`],
        ].map(([a, b]) => (
          <div key={b} className="card p-3 text-center">
            <p className="heading text-xl font-semibold text-brand">{a}</p>
            <p className="text-[11px] text-muted">{b}</p>
          </div>
        ))}
      </div>

      <div className="card relative overflow-hidden !p-0">
        <div ref={wrap} className="overflow-auto" style={{ maxHeight: "72vh" }}>
          <svg
            viewBox={`0 0 ${W} ${geo.H}`}
            style={{ width: `${ZOOMS[z] * 100}%`, display: "block", background: "var(--surface)" }}
            role="img"
            aria-label={`Mapa del viaje: ${j.title}`}
          >
            <defs>
              <clipPath id={`clip-${j.id}`}><rect width={W} height={geo.H} /></clipPath>
            </defs>
            <g clipPath={`url(#clip-${j.id})`}>
              {geo.grid.lons.map((lo) => {
                const x = geo.P(lo, j.bounds.n)[0];
                return (
                  <g key={"lo" + lo}>
                    <line x1={x} x2={x} y1={0} y2={geo.H} stroke="var(--line)" strokeWidth="1.5" />
                    <text x={x + 5} y={geo.H - 8} fontSize="16" fill="var(--muted)" opacity=".7">{lo}°E</text>
                  </g>
                );
              })}
              {geo.grid.lats.map((la) => {
                const y = geo.P(j.bounds.w, la)[1];
                return (
                  <g key={"la" + la}>
                    <line x1={0} x2={W} y1={y} y2={y} stroke="var(--line)" strokeWidth="1.5" />
                    <text x={6} y={y - 5} fontSize="16" fill="var(--muted)" opacity=".7">{la}°N</text>
                  </g>
                );
              })}

              {SEAS.map((s) => (
                <polygon key={s.id} points={geo.poly(s.pts)} fill="var(--sea)" stroke="color-mix(in srgb, var(--brand) 25%, transparent)" strokeWidth="2" strokeLinejoin="round" />
              ))}
              {LANDS.map((s) => (
                <polygon key={s.id} points={geo.poly(s.pts)} fill="var(--surface)" stroke="color-mix(in srgb, var(--brand) 25%, transparent)" strokeWidth="2" strokeLinejoin="round" />
              ))}
              {LAKES.map((s) => (
                <polygon key={s.id} points={geo.poly(s.pts)} fill="var(--sea)" stroke="color-mix(in srgb, var(--brand) 25%, transparent)" strokeWidth="2" strokeLinejoin="round" />
              ))}
              {RIVERS.map((r) => (
                <polyline key={r.id} points={geo.poly(r.pts)} fill="none" stroke="color-mix(in srgb, var(--brand) 45%, var(--sea))" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" opacity=".8" />
              ))}

              {LABELS.filter((l) => geo.inside(l.lon, l.lat)).map((l) => {
                const [x, y] = geo.P(l.lon, l.lat);
                return (
                  <text
                    key={l.t + l.lon}
                    x={x}
                    y={y}
                    textAnchor="middle"
                    fontSize={l.big ? 30 : l.small ? 17 : 21}
                    letterSpacing={l.big ? 6 : 0}
                    fontStyle={l.big ? "normal" : "italic"}
                    fontWeight={l.big ? 600 : 400}
                    fill="var(--muted)"
                    opacity={l.big ? 0.45 : 0.85}
                  >
                    {l.t}
                  </text>
                );
              })}

              {/* ruta completa (tenue) y tramo recorrido */}
              <polyline points={geo.path} fill="none" stroke="var(--muted)" strokeWidth="5" strokeDasharray="4 14" strokeLinecap="round" strokeLinejoin="round" opacity=".6" />
              <polyline
                points={geo.path}
                fill="none"
                stroke="var(--accent)"
                strokeWidth="8"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray={`${t} ${geo.L + 2000}`}
              />

              {/* lugares extra (no están en la ruta) */}
              {j.extras.map((x) => {
                const [px, py] = geo.P(x.lon, x.lat);
                const o = OFFS[x.label || "r"];
                const on = sel && sel.id === x.id;
                return (
                  <g key={x.id} onClick={() => { setSel(on ? null : x); setAuto(false); }} style={{ cursor: "pointer" }}>
                    <circle cx={px} cy={py} r="28" fill="transparent" />
                    <circle cx={px} cy={py} r="10" fill={on ? "var(--accent)" : "var(--surface)"} stroke="var(--muted)" strokeWidth="4" />
                    <text x={px + o.dx} y={py + o.dy} textAnchor={o.a} fontSize={fs - 3} fontStyle="italic" fill="var(--ink)" stroke="var(--surface)" strokeWidth="6" paintOrder="stroke">
                      {x.name}
                    </text>
                  </g>
                );
              })}

              {/* paradas */}
              {j.stops.map((st, i) => {
                const [px, py] = geo.stopXY[i];
                const o = OFFS[st.label || "r"];
                const visited = t >= geo.stopLen[i] - 0.5;
                const here = i === cur && !sel;
                return (
                  <g key={st.id} onClick={() => go(i)} style={{ cursor: "pointer" }}>
                    <circle cx={px} cy={py} r="30" fill="transparent" />
                    {here && <circle cx={px} cy={py} r="26" fill="var(--brand)" opacity=".2" style={{ animation: "glow 1.8s ease-in-out infinite", transformOrigin: `${px}px ${py}px`, transformBox: "fill-box" }} />}
                    <circle
                      cx={px}
                      cy={py}
                      r={here ? 19 : 16}
                      fill={here ? "var(--brand)" : visited ? "var(--accent)" : "var(--surface)"}
                      stroke={visited || here ? "var(--surface)" : "var(--brand)"}
                      strokeWidth={visited || here ? 4 : 4}
                    />
                    <text x={px} y={py + 8} textAnchor="middle" fontSize="22" fontWeight="700" fill={visited || here ? "var(--bg)" : "var(--brand)"}>
                      {i + 1}
                    </text>
                    <text
                      x={px + o.dx * 1.0}
                      y={py + o.dy + (st.label === "b" ? 0 : 0)}
                      textAnchor={o.a}
                      fontSize={fs}
                      fontWeight="700"
                      fill="var(--ink)"
                      stroke="var(--surface)"
                      strokeWidth="7"
                      paintOrder="stroke"
                      strokeLinejoin="round"
                    >
                      {st.name}
                    </text>
                  </g>
                );
              })}

              {/* viajero */}
              <g transform={`translate(${me.x} ${me.y})`} style={{ pointerEvents: "none" }}>
                <circle r="22" fill="var(--accent)" opacity=".25" style={{ animation: "glow 1.4s ease-in-out infinite" }} />
                <text y="-24" textAnchor="middle" fontSize="40" style={{ animation: moving ? "bob .5s ease-in-out infinite" : "none" }}>{j.icon}</text>
              </g>
            </g>
          </svg>
        </div>

        <div className="absolute right-2 top-2 flex flex-col gap-1.5">
          <button
            onClick={() => setZ((v) => Math.min(ZOOMS.length - 1, v + 1))}
            disabled={z === ZOOMS.length - 1}
            aria-label="Acercar"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-surface shadow-soft disabled:opacity-40"
          >
            <ZoomIn size={18} />
          </button>
          <button
            onClick={() => setZ((v) => Math.max(0, v - 1))}
            disabled={z === 0}
            aria-label="Alejar"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-surface shadow-soft disabled:opacity-40"
          >
            <ZoomOut size={18} />
          </button>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button onClick={prevStop} disabled={atRest && target === 0} className="btn-ghost !px-3" aria-label="Parada anterior">
          <ChevronLeft size={18} />
        </button>
        <button onClick={play} className="btn-primary flex-1">
          {playing ? <><Pause size={16} /> Pausar</> : paused ? <><Play size={16} /> Seguir</> : <><Play size={16} /> {atRest && cur >= last ? "Repetir viaje" : "Recorrer el viaje"}</>}
        </button>
        <button onClick={nextStop} disabled={atRest && target >= last} className="btn-ghost !px-3" aria-label="Parada siguiente">
          <ChevronRight size={18} />
        </button>
      </div>

      <div className="card p-5" key={info.id} style={{ animation: "riseIn .35s ease both" }}>
        {moving ? (
          <p className="flex items-center gap-2 text-sm text-muted">
            <Footprints size={16} className="text-accent" /> Viajando hacia <span className="font-semibold text-ink">{j.stops[target]?.name}</span>…
          </p>
        ) : (
          <>
            <div className="flex items-start gap-3">
              <span
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold text-bg"
                style={{ background: sel ? "var(--muted)" : "var(--brand)" }}
              >
                {sel ? <MapPin size={16} /> : cur + 1}
              </span>
              <div className="min-w-0">
                <p className="eyebrow">{sel ? "Otro lugar del relato" : `Parada ${cur + 1} de ${j.stops.length}`}</p>
                <h3 className="heading text-2xl font-semibold leading-tight">{info.name}</h3>
                <p className="mt-0.5 text-xs font-medium text-accent">{info.ref}</p>
              </div>
            </div>

            <p className="mt-3 text-sm leading-relaxed">{info.what}</p>

            {legKm > 0 && (
              <p className="mt-3 flex items-start gap-2 rounded-xl bg-bg px-3 py-2 text-xs text-muted">
                <Footprints size={14} className="mt-0.5 shrink-0 text-accent" />
                <span>
                  Desde <span className="font-semibold text-ink">{j.stops[cur - 1].name}</span>: unos {legKm.toLocaleString("es")} km
                  {legDays > 1 ? `, cerca de ${legDays} días a pie*` : ""}.
                </span>
              </p>
            )}

            <div className="mt-3 flex gap-2 rounded-xl p-3 text-sm" style={{ background: "color-mix(in srgb, var(--accent) 12%, var(--surface))" }}>
              <Lightbulb size={16} className="mt-0.5 shrink-0 text-accent" />
              <p className="leading-relaxed text-muted">{info.fact}</p>
            </div>
            {info.approx && <p className="mt-2 text-[11px] text-muted">📍 Ubicación aproximada: los estudiosos no coinciden con exactitud.</p>}
          </>
        )}
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {j.stops.map((st, i) => (
          <button
            key={st.id}
            onClick={() => go(i)}
            className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs ${
              i === cur && !sel && atRest ? "border-transparent bg-brand text-bg" : "border-line bg-surface text-muted"
            }`}
          >
            <span className="font-bold">{i + 1}</span> {st.name}
          </button>
        ))}
      </div>

      <div className="card p-4 text-sm">
        <p className="eyebrow">Para leer este viaje</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {j.readings.map(([slug, ch, label]) =>
            unlocked[slug] ? (
              <Link key={label} href={`/libro/${slug}/${ch}`} className="rounded-full bg-brand px-3 py-1 text-xs font-medium text-bg">{label}</Link>
            ) : (
              <span key={label} className="rounded-full border border-line px-3 py-1 text-xs text-muted">{label} · aún bloqueado</span>
            )
          )}
        </div>
        <p className="mt-3 text-[11px] leading-relaxed text-muted">
          * Distancias en línea recta siguiendo la ruta dibujada, y días calculados a unos {KM_DAY} km por jornada: son cálculos aproximados para dar una idea de la escala, no datos del texto bíblico. El mapa es esquemático.
        </p>
      </div>
    </div>
  );
}
