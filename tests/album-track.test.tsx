// @vitest-environment jsdom
import { expect, test, vi } from "vitest";
import { screen, fireEvent, waitFor } from "@testing-library/react";
import example from "../src/features/patches/example.json";
import { initial } from "../src/features/patches/session";

test("individual album tracks open on demand and share the album queue", async () => {
  document.body.innerHTML = '<div id="root"></div>';
  window.scrollTo = vi.fn();
  const record = { ...initial.track, title: initial.track.album, kind: "Album" };
  localStorage.setItem("album", JSON.stringify({ record, tracks: [] }));
  window.history.replaceState(null, "", "/album");
  const songs = ["Cherub Rock", "Quiet", "Today", "Hummer"].map((title) => ({
    title,
    artist: record.artist,
  }));
  let done!: (r: Response) => void;
  const slow = new Promise<Response>((resolve) => {
    done = resolve;
  });
  const patches = () => Response.json([example[0]]);
  const fetcher = vi
    .fn()
    .mockResolvedValueOnce(Response.json(songs))
    .mockResolvedValueOnce(patches())
    .mockReturnValueOnce(slow)
    .mockImplementation(async () => patches());
  vi.stubGlobal("fetch", fetcher);
  await import("../src/main");
  fireEvent.click(await screen.findByRole("button", { name: /Today/ }));
  await screen.findByRole("heading", { name: "Today", level: 1 });
  expect(fetcher).toHaveBeenCalledTimes(2);
  fireEvent.click(screen.getByRole("link", { name: /1\/4 tracks/ }));
  fireEvent.click(await screen.findByRole("button", { name: /Today/ }));
  await screen.findByRole("heading", { name: "Today", level: 1 });
  expect(fetcher).toHaveBeenCalledTimes(2);
  fireEvent.click(screen.getByRole("link", { name: /1\/4 tracks/ }));
  fireEvent.click(await screen.findByText("Resume album"));
  await screen.findByText("Generating");
  fireEvent.click(screen.getByText("Cherub Rock"));
  await screen.findByText("Generating patches…");
  expect(new URLSearchParams(location.search).get("track")).toBe("1");
  fireEvent.click(screen.getByText("All tracks"));
  fireEvent.click(await screen.findByText("Hummer"));
  await screen.findByText("Queued after the current track…");
  done(patches());
  await screen.findByRole("heading", { name: "Hummer", level: 1 });
  await waitFor(() => expect(fetcher).toHaveBeenCalledTimes(5));
  expect(
    fetcher.mock.calls.slice(1).map(([, options]) => JSON.parse(options.body).track.title),
  ).toEqual(["Today", "Cherub Rock", "Hummer", "Quiet"]);
});
