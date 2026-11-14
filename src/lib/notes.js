import { db } from "./db";

// Notas del libro de cada persona. La de la pareja solo se muestra cuando ya guardaste la tuya.
export async function notesView(user, coupleId, book) {
  const p = await db();
  const [n, us] = await Promise.all([
    p.query(
      `select n.user_id, u.name, n.rating, n.note from book_notes n
         join users u on u.id = n.user_id where n.couple_id = $1 and n.book = $2`,
      [coupleId, book]
    ),
    p.query("select id, name from users where couple_id = $1 and id <> $2 order by id limit 1", [coupleId, user.id]),
  ]);
  const mine = n.rows.find((x) => x.user_id === user.id) || null;
  const other = n.rows.find((x) => x.user_id !== user.id) || null;
  const mineHas = !!(mine && (mine.rating || mine.note));
  const otherHas = !!(other && (other.rating || other.note));
  return {
    mine: mine ? { rating: mine.rating || 0, note: mine.note || "" } : null,
    partnerName: us.rows[0]?.name || null,
    partnerHas: otherHas,
    partner: mineHas && otherHas ? { name: other.name, rating: other.rating || 0, note: other.note || "" } : null,
  };
}
