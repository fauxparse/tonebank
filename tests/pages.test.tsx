// @vitest-environment jsdom
import { expect, test, vi } from "vitest";
import { fireEvent, screen, waitFor } from "@testing-library/react";
import { initial } from "../src/features/patches/session";
import { exportPatch, readPublication } from "../src/features/library/publication";
import { shareLink } from "../src/features/share/snapshot";

test("publication only exports the selected tone and rejects private fields", () => {
  const copy = { ...initial, index: 1, originals: { 1: initial.patches[0] } };
  const file = exportPatch(copy);
  const data = JSON.parse(file.contents);
  expect(data).toEqual({ version: 1, track: initial.track, patch: initial.patches[1] });
  expect(readPublication(data, "one").patches).toEqual([initial.patches[1]]);
  expect(() => readPublication({ ...data, config: {} }, "two")).toThrow();
  expect(() => readPublication({ ...data, patch: { ...data.patch, blocks: [] } }, "two")).toThrow();
});
test("Pages library and shared links allow pedal inspection without edits or server requests", async () => {
  document.body.innerHTML = '<div id="root"></div>';
  window.scrollTo = vi.fn();
  const fetcher = vi.fn();
  vi.stubGlobal("fetch", fetcher);
  vi.stubGlobal("__PUBLIC_LIBRARY__", [
    readPublication(JSON.parse(exportPatch(initial).contents), "sample"),
  ]);
  const shared = await shareLink({ ...initial, index: 1 }, "recording");
  await import("../src/viewer/main");
  fireEvent.click(await screen.findByText("Today · Fuzz Lead"));
  await screen.findByRole("heading", { name: "Today" });
  fireEvent.click(screen.getByText("Guitar EQ 1"));
  await screen.findByText("125 Hz");
  expect(screen.queryByRole("slider")).toBeNull();
  expect(screen.queryByLabelText("Edit Tone")).toBeNull();
  expect(screen.queryByLabelText("Regenerate patches")).toBeNull();
  expect(screen.queryByText("Save this patch")).toBeNull();
  history.pushState(null, "", "/" + new URL(shared).hash);
  window.dispatchEvent(new PopStateEvent("popstate"));
  await screen.findByRole("button", { name: "Clean Intro", pressed: true });
  fireEvent.click(screen.getByRole("button", { name: "Verse" }));
  await screen.findByRole("button", { name: "Verse", pressed: true });
  expect(location.hash).toBe(new URL(shared).hash);
  fireEvent.click(screen.getByRole("link", { name: "Library" }));
  await waitFor(() => expect(location.hash).toBe(""));
  expect(fetcher).not.toHaveBeenCalled();
  expect(localStorage.length).toBe(0);
});
