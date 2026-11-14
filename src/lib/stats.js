import { db } from "./db";
import { getBook, getChapter } from "./content";

const TZ = "America/Bogota";
const timeFmt = new Intl.DateTimeFormat("en-US", { timeZone: TZ, hour: "numeric", minute: "numeric", hourCycle: "h23" });
const dayFmt = new Intl.DateTimeFormat("es", { timeZone: TZ, weekday: "long" });
export const WEEKDAYS = ["lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"];

function hm(d) {
  const p = timeFmt.formatToParts(new Date(d));
  return { h: parseInt(p.find((x) => x.type === "hour").value, 10) % 24, m: parseInt(p.find((x) => x.type === "minute").value, 10) };
}

// Hora «típica»: promedio circular, para que 11:50 p. m. y 12:10 a. m. den cerca de la medianoche.
function typicalMinutes(list) {
  if (list.length < 3) return null;
  let sx = 0;
  let sy = 0;
  for (const min of list) {
    const a = (min / 1440) * 2 * Math.PI;
    sx += Math.cos(a);
    sy += Math.sin(a);
  }
  let a = Math.atan2(sy, sx);
  if (a < 0) a += 2 * Math.PI;
  return Math.round((a / (2 * Math.PI)) * 1440) % 1440;
}

function median(arr) {
  if (!arr.length) return null;
  const s = [...arr].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

const label = (book, chapter) => {
  const b = getBook(book);
  return { book, chapter, name: b ? b.name : book, title: b ? getChapter(book, chapter).title : "" };
};

export async function loadStats(coupleId, book = null) {
  const p = await db();
  const args = book ? [coupleId, book] : [coupleId];
  const bf = book ? " and book = $2" : "";
  const [us, rd, ms, rx, pg] = await Promise.all([
    p.query("select id, name from users where couple_id = $1 order by id", [coupleId]),
    p.query(`select user_id, book, chapter, done_at from reads where couple_id = $1${bf}`, args),
    p.query(
      `select user_id, book, chapter, kind, created_at from messages
        where couple_id = $1${bf} and kind in ('text','image','audio') and deleted_at is null`,
      args
    ),
    p.query(
      `select x.user_id, count(*)::int as n from reactions x join messages m on m.id = x.message_id
        where m.couple_id = $1${book ? " and m.book = $2" : ""} group by x.user_id`,
      args
    ),
    p.query(`select book, chapter from progress where couple_id = $1${bf}`, args),
  ]);

  const users = us.rows;
  const nameOf = Object.fromEntries(users.map((x) => [x.id, x.name]));
  const people = Object.fromEntries(
    users.map((x) => [x.id, { id: x.id, name: x.name, reads: 0, first: 0, text: 0, image: 0, audio: 0, reactions: 0, readMins: [], hours: Array(24).fill(0) }])
  );
  for (const r of rx.rows) if (people[r.user_id]) people[r.user_id].reactions = r.n;

  const hours = Array(24).fill(0);
  const days = Array(7).fill(0);
  const bump = (d, uid) => {
    const { h } = hm(d);
    hours[h]++;
    if (people[uid]) people[uid].hours[h]++;
    const wd = WEEKDAYS.indexOf(dayFmt.format(new Date(d)));
    if (wd >= 0) days[wd]++;
  };

  // Lecturas: quién lee primero y cuánto espera el otro
  const byChapter = new Map();
  for (const r of rd.rows) {
    const k = `${r.book}|${r.chapter}`;
    if (!byChapter.has(k)) byChapter.set(k, []);
    byChapter.get(k).push(r);
    if (people[r.user_id]) {
      people[r.user_id].reads++;
      const t = hm(r.done_at);
      people[r.user_id].readMins.push(t.h * 60 + t.m);
    }
    bump(r.done_at, r.user_id);
  }
  const gaps = [];
  let compared = 0;
  for (const list of byChapter.values()) {
    if (list.length < 2) continue;
    list.sort((a, b) => new Date(a.done_at) - new Date(b.done_at));
    compared++;
    if (people[list[0].user_id]) people[list[0].user_id].first++;
    gaps.push((new Date(list[1].done_at) - new Date(list[0].done_at)) / 36e5);
  }

  // Mensajes por capítulo y por persona
  const perChapter = new Map();
  for (const m of ms.rows) {
    const k = `${m.book}|${m.chapter}`;
    perChapter.set(k, (perChapter.get(k) || 0) + 1);
    if (people[m.user_id]) people[m.user_id][m.kind === "text" ? "text" : m.kind === "image" ? "image" : "audio"]++;
    bump(m.created_at, m.user_id);
  }
  const doneChapters = pg.rows.map((r) => ({ ...r, n: perChapter.get(`${r.book}|${r.chapter}`) || 0 }));
  const most = [...doneChapters].filter((c) => c.n > 0).sort((a, b) => b.n - a.n || a.chapter - b.chapter).slice(0, 3);
  const leastSorted = [...doneChapters].sort((a, b) => a.n - b.n || a.chapter - b.chapter);
  const least = leastSorted.slice(0, 3);
  const tieCount = leastSorted.length ? leastSorted.filter((c) => c.n === leastSorted[0].n).length : 0;

  const total = hours.reduce((a, b) => a + b, 0);
  const peakHour = total ? hours.indexOf(Math.max(...hours)) : null;
  const peakDay = total ? days.indexOf(Math.max(...days)) : null;

  const list = Object.values(people).map((x) => ({
    id: x.id,
    name: x.name,
    reads: x.reads,
    first: x.first,
    text: x.text,
    image: x.image,
    audio: x.audio,
    messages: x.text + x.image + x.audio,
    reactions: x.reactions,
    typical: typicalMinutes(x.readMins),
    peak: x.hours.some(Boolean) ? x.hours.indexOf(Math.max(...x.hours)) : null,
  }));

  return {
    empty: total === 0,
    people: list,
    chaptersTogether: doneChapters.length,
    messages: ms.rows.length,
    hours,
    days,
    peakHour,
    peakDay,
    compared,
    firstTotal: list.reduce((a, x) => a + x.first, 0),
    medianGapHours: median(gaps),
    most: most.map((c) => ({ ...label(c.book, c.chapter), n: c.n })),
    least: least.map((c) => ({ ...label(c.book, c.chapter), n: c.n })),
    leastTies: tieCount > 3 ? tieCount - 3 : 0,
    nameOf,
  };
}
