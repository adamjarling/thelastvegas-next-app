import { getCollection, type CollectionEntry } from "astro:content";

const visible = <T extends { data: { visibility: string } }>(e: T) => e.data.visibility === "public";

export async function releases() {
  return (await getCollection("releases", visible)).sort(
    (a, b) => a.data.year - b.data.year || a.data.title.localeCompare(b.data.title),
  );
}
export async function shows() {
  return (await getCollection("shows", visible)).sort((a, b) =>
    a.data.date.localeCompare(b.data.date),
  );
}
export async function people() {
  return (await getCollection("people", visible)).sort((a, b) => a.data.order - b.data.order);
}
export async function chapters() {
  return (await getCollection("chapters", visible)).sort((a, b) => a.data.order - b.data.order);
}

let mediaCache: Map<string, CollectionEntry<"media">> | undefined;
export async function mediaById() {
  mediaCache ??= new Map((await getCollection("media", visible)).map((m) => [m.id, m]));
  return mediaCache;
}
/** Look up media ids; an unknown or hidden id fails the build instead of leaving a hole. */
export async function pick(ids: string[]) {
  const all = await mediaById();
  return ids.map((id) => {
    const m = all.get(id);
    if (!m) throw new Error(`media "${id}" not found (or hidden)`);
    return m;
  });
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
type Parts = { y: string; m?: number; d?: number };
const parse = (s: string): Parts => {
  const [y, m, d] = s.split("-");
  return { y, m: m ? Number(m) : undefined, d: d ? Number(d) : undefined };
};
const one = ({ y, m, d }: Parts) =>
  m === undefined ? y : d === undefined ? `${MONTHS[m - 1]} ${y}` : `${MONTHS[m - 1]} ${d}, ${y}`;

/** "Apr 17, 2010", "May–Jul 2006", "Oct 23 – Nov 9, 2013", or "?" for an unknown date. */
export function when(e: { date: string; end?: string; when?: string }) {
  if (e.when) return e.when;
  if (e.date === "unknown") return "?";
  const a = parse(e.date);
  if (!e.end) return one(a);
  const b = parse(e.end);
  if (a.y === b.y && a.d === undefined && a.m && b.m) return `${MONTHS[a.m - 1]}–${MONTHS[b.m - 1]} ${a.y}`;
  if (a.y === b.y && a.d && b.d && a.m && b.m) {
    return a.m === b.m
      ? `${MONTHS[a.m - 1]} ${a.d}–${b.d}, ${a.y}`
      : `${MONTHS[a.m - 1]} ${a.d} – ${MONTHS[b.m - 1]} ${b.d}, ${a.y}`;
  }
  return `${one(a)} – ${one(b)}`;
}

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
/** Data text allows *title* (rendered as <i>, shown underlined) and nothing else. */
export const inline = (s: string) => esc(s).replace(/\*([^*]+)\*/g, "<i>$1</i>");
