// @vitest-environment jsdom
import { test, expect, vi } from "vitest";
import { screen, fireEvent } from "@testing-library/react";
import * as publication from "../src/features/library/publication";
import { initial } from "../src/features/patches/session";

test("tone edits follow a track through the album and saved tabs, and reset independently", async () => {
  document.body.innerHTML = '<div id="root"></div>';
  window.scrollTo = vi.fn();
  const record = { ...initial.track, kind: "Album", title: initial.track.album };
  localStorage.setItem(
    "album",
    JSON.stringify({
      record,
      tracks: [{ title: "Today", artist: record.artist, result: initial }],
    }),
  );
  history.replaceState(null, "", "/?recording=today&album=itunes-721207206");
  await import("../src/main");
  const saveAll = await screen.findByText("Save all 4 patches");
  expect(screen.queryByRole("button", { name: "Download Fuzz Lead" })).toBeNull();
  fireEvent.click(saveAll);
  const knob = screen.getByRole("slider", { name: "Sustain" });
  knob.setPointerCapture = vi.fn();
  vi.spyOn(knob, "getBoundingClientRect").mockReturnValue(new DOMRect(60, 160, 80, 80));
  const move = (clientX: number, clientY: number, expected: number, shiftKey = false) => {
    fireEvent.pointerMove(knob, { clientX, clientY, pointerId: 1, shiftKey });
    expect(knob.getAttribute("aria-valuenow")).toBe(String(expected));
  };
  fireEvent.pointerDown(knob, { button: 0, clientX: 100, clientY: 200, pointerId: 1 });
  move(60, 200, 18);
  move(100, 160, 50);
  move(140, 200, 82);
  move(100, 200, 82);
  move(103, 240, 100);
  move(97, 240, 100);
  move(100, 160, 50);
  move(140, 200, 53, true);
  fireEvent.pointerUp(knob, { pointerId: 1 });
  expect(knob.getAttribute("aria-valuenow")).toBe("53");
  fireEvent.doubleClick(knob);
  expect(knob.getAttribute("aria-valuenow")).toBe("91");
  fireEvent.keyDown(knob, { key: "ArrowDown" });
  expect(knob.getAttribute("aria-valuenow")).toBe("90");
  fireEvent.click(screen.getByRole("button", { name: "Edit Sustain" }));
  const input = screen.getByRole("spinbutton", { name: "Sustain" });
  fireEvent.change(input, { target: { value: "64" } });
  fireEvent.keyDown(input, { key: "Enter" });
  fireEvent.click(screen.getByRole("button", { name: "Neck" }));
  fireEvent.click(screen.getByRole("button", { name: "Increase Bass" }));
  fireEvent.click(screen.getByText("Tape"));
  fireEvent.click(await screen.findByRole("switch", { name: "Trail" }));
  fireEvent.click(screen.getByText("Guitar EQ 1"));
  fireEvent.keyDown(await screen.findByRole("slider", { name: "125 Hz" }), { key: "ArrowUp" });
  const stored = (key: string) => JSON.parse(localStorage.getItem(key)!);
  const patch = stored("current").patches[0];
  expect(patch).toMatchObject({ pickup: "Neck", amp: { bass: 6 } });
  expect(patch.blocks[1].values[0]).toBe(64);
  expect(patch.blocks[2].values[0]).toBe(-3.5);
  expect(patch.blocks[3].values[4]).toBe("Off");
  expect(stored("album").tracks[0].result.patches[0]).toEqual(patch);
  expect(stored("saved")[1].patches[0]).toEqual(patch);
  fireEvent.click(screen.getByRole("button", { name: /02 Clean Intro/ }));
  await screen.findByRole("button", { name: /02 Clean Intro/, pressed: true });
  fireEvent.click(screen.getByRole("button", { name: "Decrease Tone" }));
  const download = vi.spyOn(publication, "downloadPatch").mockImplementation(() => {});
  fireEvent.click(screen.getByRole("button", { name: "Download Clean Intro" }));
  expect(download).toHaveBeenCalledWith(
    expect.objectContaining({ index: 1, patches: stored("current").patches }),
  );
  download.mockRestore();
  fireEvent.click(screen.getByRole("link", { name: /Saved/ }));
  fireEvent.click(await screen.findByText("Today · Fuzz Lead"));
  fireEvent.click(await screen.findByRole("button", { name: "Reset tone" }));
  expect(stored("saved")[0].patches[0]).toEqual(initial.patches[0]);
  expect(stored("saved")[0].patches[1].tone).toBe(9);
  expect(screen.queryByText("Reset tone")).toBeNull();
});
