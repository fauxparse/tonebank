// @vitest-environment jsdom
import { expect, test, vi } from "vitest";
import { screen, fireEvent, waitFor, renderHook, act } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { albumId } from "../src/app/navigation";
import { useAlbum, prepareAlbum } from "../src/features/album/useAlbum";
import { initial } from "../src/features/patches/session";
import example from "../src/features/patches/example.json";
test("album preview, pause, resume, retry, recall and save a whole album", async () => {
  document.body.innerHTML = '<div id="root"></div>';
  window.scrollTo = vi.fn();
  const record = {
    kind: "Album",
    artist: "The Smashing Pumpkins",
    album: "Gish",
    title: "Gish",
    year: "1991",
    art: "",
    collectionId: 123,
  };
  const songs = ["I Am One", "Siva", "Crush"].map((title) => ({ title, artist: record.artist }));
  let finishFirst!: (response: Response) => void;
  const first = new Promise<Response>((resolve) => {
    finishFirst = resolve;
  });
  const fetcher = vi
    .fn()
    .mockResolvedValueOnce(Response.json([record]))
    .mockResolvedValueOnce(Response.json(songs))
    .mockReturnValueOnce(first)
    .mockResolvedValueOnce(Response.json({ error: "Invalid chorus rate" }, { status: 400 }))
    .mockResolvedValueOnce(Response.json([example[1]]))
    .mockResolvedValueOnce(Response.json([example[2]]));
  vi.stubGlobal("fetch", fetcher);
  await import("../src/main");
  fireEvent.change(await screen.findByLabelText("Find music"), { target: { value: "Gish" } });
  fireEvent.click(await screen.findByText("Gish"));
  const start = await screen.findByText("Generate all 3 tracks");
  expect(fetcher).toHaveBeenCalledTimes(2);
  fireEvent.click(start);
  fireEvent.click(await screen.findByText("Pause after track"));
  finishFirst(Response.json([example[0], example[1]]));
  fireEvent.click(await screen.findByText("Resume album"));
  fireEvent.click(await screen.findByText("Retry failed tracks"));
  await screen.findByText("3 / 3 tracks ready");
  expect(
    fetcher.mock.calls.slice(2).map(([, options]) => JSON.parse(options.body).track.title),
  ).toEqual(["I Am One", "Siva", "Crush", "Siva"]);
  fireEvent.click(screen.getByText("Save album"));
  await waitFor(() => expect(JSON.parse(localStorage.getItem("saved")!)).toHaveLength(4));
  fetcher.mockResolvedValueOnce(Response.json([example[3]]));
  fireEvent.click(screen.getByText("Generate album overview"));
  await screen.findByText("Save this patch");
  fireEvent.click(screen.getByText("All tracks"));
  await screen.findByText("3 / 3 tracks ready");
  fireEvent.click(screen.getByText("Overview"));
  await screen.findByText("Save this patch");
  expect(fetcher).toHaveBeenCalledTimes(7);
  fireEvent.click(screen.getByText("All tracks"));
  await screen.findByText("Regenerate album");
  fireEvent.click(screen.getByText("Siva"));
  await screen.findByRole("heading", { name: "Siva" });
  expect(screen.getByText("Patch saved")).toBeTruthy();
  fireEvent.click(screen.getByRole("link", { name: /3\/3 tracks/ }));
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  fireEvent.click(await screen.findByText("Regenerate album"));
  expect(fetcher).toHaveBeenCalledTimes(7);
  fetcher.mockImplementation(() => Promise.resolve(Response.json([example[2]])));
  fireEvent.click(screen.getByText("Generate again"));
  await waitFor(() => expect(fetcher).toHaveBeenCalledTimes(10));
  await screen.findByText("3 / 3 tracks ready");
  expect(JSON.parse(localStorage.getItem("saved")!)).toHaveLength(4);
  fireEvent.click(screen.getByText("Overview"));
  await screen.findByText("Save this patch");
  expect(fetcher).toHaveBeenCalledTimes(10);
});

test("restores a paused manual album and only requests the unfinished tracks", async () => {
  const record = {
    ...initial.track,
    title: "Siamese Dream",
    kind: "Album" as const,
    collectionId: undefined,
  };
  const tracks = [
    { title: "Today", artist: record.artist, result: initial },
    { title: "Mayonaise", artist: record.artist },
  ];
  localStorage.setItem("album", JSON.stringify({ record, tracks }));
  const fetcher = vi.fn().mockResolvedValueOnce(Response.json([example[0]]));
  vi.stubGlobal("fetch", fetcher);
  const client = new QueryClient();
  const view = renderHook(() => useAlbum(albumId(record)), {
    wrapper: ({ children }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    ),
  });
  expect(view.result.current.running).toBe(false);
  expect(fetcher).not.toHaveBeenCalled();
  act(() => view.result.current.start({ provider: "GLM", model: "", effort: "enabled" }, []));
  await waitFor(() => expect(view.result.current.running).toBe(false));
  expect(fetcher).toHaveBeenCalledTimes(1);
  expect(JSON.parse(fetcher.mock.calls[0][1].body).track.title).toBe("Mayonaise");
  expect(view.result.current.album?.tracks[1].result?.patches).toHaveLength(1);
  view.unmount();
});

test("switching albums drops the old queue and ignores a late result", async () => {
  localStorage.removeItem("album");
  const first = { ...initial.track, kind: "Album" as const, title: "Siamese Dream" };
  const next = { ...first, title: "Gish", collectionId: 123 };
  let finish!: (response: Response) => void;
  const fetcher = vi.fn(
    () =>
      new Promise<Response>((resolve) => {
        finish = resolve;
      }),
  );
  vi.stubGlobal("fetch", fetcher);
  const client = new QueryClient();
  sessionStorage.clear();
  const firstId = prepareAlbum(first);
  const nextId = prepareAlbum(next);
  const view = renderHook((id: string) => useAlbum(id), {
    initialProps: firstId,
    wrapper: ({ children }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    ),
  });
  act(() =>
    view.result.current.start(
      { provider: "GLM", model: "", effort: "enabled" },
      ["Today", "Mayonaise"].map((title) => ({ title, artist: first.artist })),
    ),
  );
  await waitFor(() => expect(view.result.current.active).toBe(0));
  view.rerender(nextId);
  expect(view.result.current.running).toBe(false);
  expect(view.result.current.active).toBe(-1);
  finish(Response.json([example[1]]));
  await waitFor(() => expect(client.isMutating()).toBe(0));
  expect(view.result.current.album).toMatchObject({ record: next, tracks: [] });
  view.rerender(firstId);
  expect(view.result.current.album?.tracks.map((t) => t.title)).toEqual(["Today", "Mayonaise"]);
  expect(view.result.current.running).toBe(false);
  expect(fetcher).toHaveBeenCalledTimes(1);
  view.unmount();
});
