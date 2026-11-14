// Lluvia de confeti y símbolos para la celebración (solo CSS, sin JS en el cliente).
const PIECES = ["🎉", "✨", "⭐", "📖", "🕊️", "🌟", "🎊"];
const COLORS = ["#f97316", "#facc15", "#22c55e", "#38bdf8", "#a78bfa", "#f472b6"];

export default function Confetti({ count = 46 }) {
  return (
    <div className="confetti pointer-events-none fixed inset-0 z-30 overflow-hidden" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => {
        const left = (i * 37 + 11) % 100;
        const delay = ((i * 13) % 20) * 0.18;
        const dur = 3.4 + ((i * 7) % 6) * 0.5;
        const emoji = i % 3 === 0;
        const style = {
          left: `${left}%`,
          top: 0,
          animation: `confettiFall ${dur}s ease-in ${delay}s both`,
        };
        return emoji ? (
          <span key={i} className="absolute text-2xl" style={style}>{PIECES[i % PIECES.length]}</span>
        ) : (
          <span
            key={i}
            className="absolute"
            style={{
              ...style,
              width: 8 + (i % 3) * 3,
              height: 12 + (i % 4) * 3,
              borderRadius: i % 2 ? 2 : 999,
              background: COLORS[i % COLORS.length],
            }}
          />
        );
      })}
    </div>
  );
}
