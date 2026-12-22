// @vitest-environment jsdom
import { expect, test, vi } from "vitest";
import { screen, fireEvent } from "@testing-library/react";
import { initial } from "../src/features/patches/session";
import { withSourceTrack } from "../src/features/album/useAlbum";

test("a standalone song carries its edited patches into the album and skips generation", async () => {
  document.body.innerHTML = '<div id="root"></div>';
  window.scrollTo = vi.fn();
  const songs = ["Cherub Rock", "Today"].map((title) => ({ title, artist: initial.track.artist }));
  const fetcher = vi
    .fn()
    .mockResolvedValueOnce(Response.json(songs))
    .mockResolvedValueOnce(Response.json([initial.patches[1]]));
  vi.stubGlobal("fetch", fetcher);
  localStorage.setItem(
    "current",
    JSON.stringify({
      ...initial,
      track: { ...initial.track, collectionId: undefined },
    }),
  );
  history.replaceState(null, "", "/?recording=today");
  await import("../src/main");
  fireEvent.click(await screen.findByRole("button", { name: "Neck" }));
  fireEvent.click(screen.getByTitle("Open album"));
  await screen.findByText("1 / 2 tracks ready");
  const params = new URL(fetcher.mock.calls[0][0], location.href).searchParams;
  expect(Object.fromEntries(params)).toEqual({
    artist: initial.track.artist,
    title: initial.track.album,
  });
  fireEvent.click(screen.getByRole("button", { name: /Today.*4 patches/ }));
  await screen.findByRole("heading", { name: "Today" });
  expect(screen.getByRole("button", { name: "Neck" }).getAttribute("aria-pressed")).toBe("true");
  expect(fetcher).toHaveBeenCalledTimes(1);
  fireEvent.click(screen.getByRole("link", { name: /1\/2 tracks/ }));
  fireEvent.click(await screen.findByText("Resume album"));
  await screen.findByText("2 / 2 tracks ready");
  expect(fetcher).toHaveBeenCalledTimes(2);
  expect(JSON.parse(fetcher.mock.calls[1][1].body).track.title).toBe("Cherub Rock");
  expect(JSON.parse(localStorage.getItem("album")!).tracks[1].result.id).toBe(initial.id);
});

test("source matching distinguishes artists and versions and clears a previous failure", () => {
  const list = [
    { title: "Today", artist: "Other" },
    { title: "Today (Live)", artist: initial.track.artist },
    { title: " today ", artist: initial.track.artist, error: "failed" },
  ];
  const tracks = withSourceTrack(list, initial);
  expect(tracks.map((t) => t.result?.id)).toEqual([undefined, undefined, initial.id]);
  expect(tracks[2].error).toBeUndefined();
});
