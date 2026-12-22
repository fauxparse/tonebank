// @vitest-environment jsdom
import { deflateSync } from "node:zlib";
import { expect, test, vi } from "vitest";
import { fireEvent, screen, waitFor } from "@testing-library/react";
import { initial } from "../src/features/patches/session";
import { openSnapshot, shareLink } from "../src/features/share/snapshot";

const entry = structuredClone(initial);
entry.index = 2;
entry.patches[2].name = "🎸 · 低音";
entry.patches[2].amp = { channel: "Clean", bass: 6, gain: 5, treble: 7, mid: 4, reverb: 2 };
entry.originals = { 2: initial.patches[2] };
test("single patch links omit sibling tabs, history, identifiers and unsafe artwork", async () => {
  const url = new URL(
    await shareLink(
      { ...entry, track: { ...entry.track, art: "https://example.com/untrusted" } },
      "patch",
    ),
  );
  expect(url.search).toBe("");
  const copy = await openSnapshot(url.hash.slice(1));
  expect(copy.patches).toEqual([entry.patches[2]]);
  expect(copy.index).toBe(0);
  expect(copy.track.art).toBe("");
  expect(copy.originals).toBeUndefined();
  expect(copy.id).not.toBe(entry.id);
  await expect(openSnapshot(url.hash.slice(1, -8))).rejects.toThrow();
  await expect(openSnapshot("share=v2.aaa")).rejects.toThrow();
});
test("rejects invalid controls, invalid indices and oversized decompressed data", async () => {
  const pack = (data: unknown) =>
    "share=v1." + deflateSync(JSON.stringify(data)).toString("base64url");
  await expect(openSnapshot(pack({ ...entry, index: 9 }))).rejects.toThrow();
  const invalid = structuredClone(entry);
  invalid.patches[0].blocks[0].model = "Unknown";
  await expect(openSnapshot(pack(invalid))).rejects.toThrow();
  await expect(openSnapshot(pack({ ...entry, extra: "a".repeat(90000) }))).rejects.toThrow(
    "Snapshot too large",
  );
});
test("configured viewer links use the other origin", async () => {
  vi.stubEnv("VITE_SHARE_URL", "https://viewer.example/");
  try {
    const url = new URL(await shareLink(entry, "patch"));
    expect(url.origin).toBe("https://viewer.example");
  } finally {
    vi.unstubAllEnvs();
  }
});
test("open a recording without local data, edit and save, then copy either scope", async () => {
  document.body.innerHTML = '<div id="root"></div>';
  window.scrollTo = vi.fn();
  const fetcher = vi.fn();
  vi.stubGlobal("fetch", fetcher);
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  const writeText = vi.fn().mockResolvedValue(undefined);
  Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
  const url = await shareLink(entry, "recording");
  history.replaceState(null, "", "/" + new URL(url).hash);
  await import("../src/main");
  await screen.findByRole("button", { name: /03 🎸/, pressed: true });
  expect(localStorage.getItem("saved")).toBeNull();

  fireEvent.click(screen.getByRole("button", { name: "Increase Bass" }));
  await waitFor(() => expect(location.hash).toBe(""));
  fireEvent.click(screen.getByText("Save this patch"));
  const saved = JSON.parse(localStorage.getItem("saved")!)[0];
  expect(saved.patches[2].amp.bass).toBe(7);
  fireEvent.click(screen.getByRole("button", { name: "Share" }));
  for (const count of [1, 4]) {
    if (count === 4) fireEvent.click(screen.getByText("All 4 patches"));
    await waitFor(() =>
      expect(screen.getByText("Copy link").closest("button")?.disabled).toBe(false),
    );
    fireEvent.click(screen.getByText("Copy link"));
    await screen.findByText("Copied");
    const link = new URL(writeText.mock.calls.at(-1)![0]);
    const decoded = await openSnapshot(link.hash.slice(1));
    expect(decoded.patches).toHaveLength(count);
    expect(decoded.patches[decoded.index]).toEqual(saved.patches[2]);
  }
  expect(fetcher).not.toHaveBeenCalled();
});
