import { afterEach, expect, test, vi } from "vitest";
import { search, tracklist } from "../server/search";

const radiohead = { artistId: 657515, artistName: "Radiohead" };
const reminder = {
  ...radiohead,
  kind: "song",
  trackName: "A Reminder (Remastered)",
  collectionName: "OK Computer OKNOTOK 1997 2017",
  collectionId: 1239489060,
  discNumber: 2,
  artworkUrl100: "https://example.com/100x100bb.jpg",
  releaseDate: "2017-06-23",
};
const otherReminder = {
  kind: "song",
  trackName: "A Reminder",
  artistName: "Trevor Hall",
  collectionName: "The Fruitful Darkness",
};

afterEach(() => vi.unstubAllGlobals());

test.each(["A Reminder Radiohead", "Radiohead A Reminder", "A Reminder by Radiohead"])(
  "finds a track through the artist catalogue for %s",
  async (query) => {
    vi.stubGlobal("fetch", async (input: string) => {
      const { pathname, searchParams: params } = new URL(input);
      if (pathname === "/lookup" && params.get("id") === String(radiohead.artistId))
        return Response.json({
          results: [radiohead, reminder, { ...reminder, trackName: "I Promise" }],
        });
      if (params.get("entity") === "musicArtist") {
        const term = params.get("term");
        return Response.json({
          results: term === "A Reminder Radiohead" || term === "Reminder" ? [] : [radiohead],
        });
      }
      return Response.json({ results: params.get("entity") === "song" ? [otherReminder] : [] });
    });

    const hits = await search(query);
    expect(hits[0]).toEqual({
      kind: "Song",
      title: reminder.trackName,
      artist: radiohead.artistName,
      album: reminder.collectionName,
      collectionId: reminder.collectionId,
      art: "https://example.com/400x400bb.jpg",
      year: "2017",
    });
    expect(hits).toContainEqual(
      expect.objectContaining({ title: "A Reminder", artist: "Trevor Hall" }),
    );
    expect(hits).not.toContainEqual(expect.objectContaining({ title: "I Promise" }));
  },
);

test("returns a matching text search result without looking up the artist", async () => {
  const fetcher = vi.fn(async () => Response.json({ results: [reminder] }));
  vi.stubGlobal("fetch", fetcher);
  expect(await search("A Reminder by Radiohead")).toContainEqual(
    expect.objectContaining({ kind: "Song", title: reminder.trackName }),
  );
  expect(fetcher).toHaveBeenCalledTimes(2);
});

test("keeps normal search results if the artist catalogue is unavailable", async () => {
  vi.stubGlobal("fetch", async (input: string) => {
    const { pathname, searchParams: params } = new URL(input);
    if (pathname === "/lookup") return new Response(null, { status: 503 });
    const results = params.get("entity") === "musicArtist" ? [radiohead] : [otherReminder];
    return Response.json({ results });
  });

  expect(await search("Radiohead A Reminder")).toContainEqual(
    expect.objectContaining({ title: "A Reminder", artist: "Trevor Hall" }),
  );
});

test("uses the artist found when another artist search times out", async () => {
  vi.stubGlobal("fetch", async (input: string, { signal }: { signal: AbortSignal }) => {
    const { pathname, searchParams: params } = new URL(input);
    if (pathname === "/lookup") {
      signal.throwIfAborted();
      return Response.json({ results: [reminder] });
    }
    if (params.get("entity") !== "musicArtist") return Response.json({ results: [] });
    if (params.get("term") === "radiohead") return Response.json({ results: [radiohead] });
    return new Promise((_, reject) =>
      signal.addEventListener("abort", () => reject(signal.reason), { once: true }),
    );
  });

  expect(await search("Radiohead A Reminder")).toContainEqual(
    expect.objectContaining({ kind: "Song", title: reminder.trackName }),
  );
});

test.each([undefined, 999])(
  "resolves the album from song results with collection ID %s",
  async (id) => {
    vi.stubGlobal("fetch", async (input: string) => {
      const { pathname, searchParams } = new URL(input);
      if (pathname === "/lookup") {
        return Response.json({
          results: searchParams.get("id") === String(reminder.collectionId) ? [reminder] : [],
        });
      }
      return Response.json({
        results:
          searchParams.get("entity") === "album"
            ? [
                { ...reminder, artistName: "Other", collectionId: 123 },
                { ...reminder, collectionName: "Other", collectionId: 456 },
              ]
            : [reminder],
      });
    });
    expect(await tracklist(id, "Radiohead", reminder.collectionName)).toEqual([
      { title: reminder.trackName, artist: "Radiohead" },
    ]);
  },
);
