"use client";
import { useState } from "react";
import { JOURNEYS, GROUPS } from "@/data/journeys";
import JourneyMap from "@/components/JourneyMap";

export default function Lugares({ unlocked }) {
  const [id, setId] = useState(JOURNEYS[0].id);
  const j = JOURNEYS.find((x) => x.id === id) || JOURNEYS[0];

  return (
    <div className="space-y-5">
      <div className="space-y-3">
        {GROUPS.map((g) => (
          <div key={g}>
            <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-widest text-muted">{g}</p>
            <div className="flex flex-wrap gap-2">
              {JOURNEYS.filter((x) => x.group === g).map((x) => (
                <button
                  key={x.id}
                  onClick={() => setId(x.id)}
                  className={`flex items-center gap-2 rounded-full border px-3.5 py-2 text-sm transition active:scale-95 ${
                    x.id === id ? "border-transparent bg-brand text-bg" : "border-line bg-surface"
                  }`}
                >
                  <span>{x.emoji}</span> {x.title}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div key={j.id} className="space-y-4" style={{ animation: "riseIn .4s ease both" }}>
        <div>
          <p className="eyebrow">{j.group} · {j.refs}</p>
          <h2 className="heading text-2xl font-semibold">{j.emoji} {j.title}</h2>
          <p className="mt-2 text-sm text-muted">{j.intro}</p>
        </div>
        <JourneyMap journey={j} unlocked={unlocked} />
      </div>
    </div>
  );
}
