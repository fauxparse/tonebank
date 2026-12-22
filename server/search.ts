import type { Song } from "../src/shared/rig.ts";
export async function search(term: string) {
  const results = await Promise.allSettled(
    ["song", "album"].map(async (entity) => {
      const r = await fetch(
        "https://itunes.apple.com/search?" + new URLSearchParams({ term, entity, limit: "25" }),
        { signal: AbortSignal.timeout(9000) },
      );
      if (!r.ok) throw Error();
      return (await r.json()).results;
    }),
  );
  if (results.every((x) => x.status === "rejected"))
    throw Error("Music search unavailable. Enter a song manually.");
  const items = new Map<string, Song>();
  for (const list of results)
    if (list.status === "fulfilled")
      for (const t of list.value) {
        for (const kind of t.trackName ? (["Song", "Album"] as const) : (["Album"] as const)) {
          const title = kind === "Album" ? t.collectionName : t.trackName;
          if (title && t.artistName)
            items.set(kind + title + t.artistName, {
              kind,
              title,
              artist: t.artistName,
              album: t.collectionName || "",
              art: t.artworkUrl100?.replace("100x100", "400x400") || "",
              year: t.releaseDate?.slice(0, 4) || "",
            });
        }
      }
  const score = (s: Song) =>
    term
      .toLowerCase()
      .split(/\s+/)
      .reduce((n, w) => n + Number((s.artist + " " + s.title).toLowerCase().includes(w)), 0);
  return [...items.values()].sort((a, b) => score(b) - score(a));
}
