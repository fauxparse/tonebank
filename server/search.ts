import type { Song } from "../src/shared/rig.ts";

type CatalogRow = {
  artistId?: number;
  artistName?: string;
  collectionId?: number;
  collectionName?: string;
  kind?: string;
  trackName?: string;
  artworkUrl100?: string;
  releaseDate?: string;
};

async function catalogRows(
  endpoint: "search" | "lookup",
  params: Record<string, string>,
  signal: AbortSignal,
): Promise<CatalogRow[]> {
  const response = await fetch(
    "https://itunes.apple.com/" + endpoint + "?" + new URLSearchParams(params),
    { signal },
  );
  if (!response.ok) throw Error();
  const { results } = await response.json();
  return results;
}

function musicItem(row: CatalogRow, kind: Song["kind"]): Song | undefined {
  const title = kind === "Album" ? row.collectionName : row.trackName;
  if (!title || !row.artistName) return;
  return {
    collectionId: row.collectionId,
    kind,
    title,
    artist: row.artistName,
    album: row.collectionName || "",
    art: row.artworkUrl100?.replace("100x100", "400x400") || "",
    year: row.releaseDate?.slice(0, 4) || "",
  };
}

const itemKey = ({ kind, title, artist }: Song) => JSON.stringify([kind, title, artist]);
const normalize = (text: string) =>
  text
    .normalize("NFKD")
    .toLowerCase()
    .replace(/\p{M}/gu, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
const containsPhrase = (text: string, phrase: string) =>
  !!phrase && ` ${text} `.includes(` ${phrase} `);

function titleForArtist(query: string, artist: string) {
  if (query.startsWith(artist + " ")) return query.slice(artist.length + 1);
  if (query.endsWith(" " + artist)) return query.slice(0, -artist.length - 1).replace(/ by$/, "");
  return "";
}

async function artistTracks(term: string, query: string) {
  // The artist lookup can return tracks omitted by text search.
  const artistSignal = AbortSignal.timeout(1200);
  const words = query.split(" ");
  const namedArtist = /\s+by\s+(.+)$/i.exec(term)?.[1];
  const guesses = new Set([term, ...(namedArtist ? [namedArtist] : [words[0], words.at(-1)!])]);
  const results = await Promise.allSettled(
    [...guesses]
      .filter((guess) => guess.length > 1)
      .map((term) =>
        catalogRows("search", { term, entity: "musicArtist", limit: "10" }, artistSignal),
      ),
  );
  const candidates = new Map<number, string>();
  for (const result of results) {
    if (result.status !== "fulfilled") continue;
    for (const { artistId, artistName } of result.value) {
      const title = artistName && titleForArtist(query, normalize(artistName));
      if (artistId && title) candidates.set(artistId, title);
    }
  }
  if (!candidates.size) return [];
  const id = [...candidates.keys()].slice(0, 3).join(",");
  const rows = await catalogRows(
    "lookup",
    { id, entity: "song", limit: "200" },
    AbortSignal.timeout(2000),
  );
  return rows.flatMap((row) => {
    const title = row.artistId && candidates.get(row.artistId);
    if (row.kind !== "song" || !row.trackName || !title) return [];
    if (!containsPhrase(normalize(row.trackName), title)) return [];
    const item = musicItem(row, "Song");
    return item ? [item] : [];
  });
}

export async function search(term: string): Promise<Song[]> {
  const results = await Promise.allSettled(
    ["song", "album"].map((entity) =>
      catalogRows("search", { term, entity, limit: "25" }, AbortSignal.timeout(9000)),
    ),
  );
  if (results.every((x) => x.status === "rejected"))
    throw Error("Music search unavailable. Enter a song manually.");
  const items = new Map<string, Song>();
  for (const list of results)
    if (list.status === "fulfilled")
      for (const t of list.value) {
        for (const kind of t.trackName ? (["Song", "Album"] as const) : (["Album"] as const)) {
          const item = musicItem(t, kind);
          if (item) items.set(itemKey(item), item);
        }
      }
  const score = (s: Song) =>
    term
      .toLowerCase()
      .split(/\s+/)
      .reduce((n, w) => n + Number((s.artist + " " + s.title).toLowerCase().includes(w)), 0);
  const ranked = [...items.values()].sort((a, b) => score(b) - score(a));
  const query = normalize(term);
  const hasMatch = ranked.some(({ title, artist }) => {
    const name = normalize(artist);
    return query === name || containsPhrase(normalize(title), titleForArtist(query, name) || query);
  });
  if (hasMatch || !query.includes(" ")) return ranked;

  const matches = await artistTracks(term, query).catch(() => []);
  if (!matches.length) return ranked;
  return [...new Map([...matches, ...ranked].map((item) => [itemKey(item), item])).values()];
}

type TrackRow = {
  collectionId: number;
  kind: string;
  trackName: string;
  artistName: string;
  discNumber: number;
  trackNumber: number;
};
export async function tracklist(id?: number, artist?: string, title?: string) {
  if (id) {
    try {
      return await collectionTracks(id);
    } catch (error) {
      if (!artist || !title) throw error;
    }
  }
  if (!artist || !title) throw Error("Missing album details.");
  const signal = AbortSignal.timeout(9000);
  for (const entity of ["album", "song"]) {
    const rows = await catalogRows(
      "search",
      { term: artist + " " + title, entity, limit: "50" },
      signal,
    );
    const match = rows.find(
      (row) =>
        row.collectionId &&
        normalize(row.artistName ?? "") === normalize(artist) &&
        normalize(row.collectionName ?? "") === normalize(title),
    );
    if (match?.collectionId) return collectionTracks(match.collectionId);
  }
  throw Error("No matching album found.");
}

async function collectionTracks(id: number) {
  const response = await fetch(
    "https://itunes.apple.com/lookup?" +
      new URLSearchParams({ id: String(id), entity: "song", limit: "200" }),
    { signal: AbortSignal.timeout(12000) },
  );
  if (!response.ok) throw Error("Could not load the track list.");
  const { results }: { results: TrackRow[] } = await response.json();
  const tracks = results
    .filter((t) => t.collectionId === id && t.kind === "song" && t.trackName)
    .sort((a, b) => a.discNumber - b.discNumber || a.trackNumber - b.trackNumber)
    .map((t) => ({ title: t.trackName, artist: t.artistName }));
  if (!tracks.length) throw Error("No tracks found for this edition.");
  return tracks;
}
