// @vitest-environment jsdom
import { test, vi, expect } from "vitest";
import { screen, fireEvent } from "@testing-library/react";
import { parse } from "../src/shared/rig";
import example from "../src/features/patches/example.json";
test("checks model, slot, rate and control count", () => {
  expect(parse(JSON.stringify(example))).toEqual(example);
  function chorus(values: number[], model = "G-Chorus") {
    return parse(JSON.stringify([{ ...example[0], blocks: [{ slot: "MOD", model, values }] }]));
  }
  expect(chorus([48, 1.6, 55])).toHaveLength(1);
  expect(() => chorus([48, 33, 55])).toThrow();
  expect(() => chorus([48, 1, 55, 35])).toThrow();
  expect(() => chorus([48, 1, 55], "Lazaro")).toThrow();
});
test("inspect an effect, save a patch, generate an album and recall the saved patch", async () => {
  document.body.innerHTML = '<div id="root"></div>';
  window.scrollTo = vi.fn();
  history.replaceState(null, "", "/?recording=today");
  await import("../src/main");
  fireEvent.click(await screen.findByText("Guitar EQ 1"));
  expect(await screen.findByText("125 Hz")).toBeTruthy();
  fireEvent.click(screen.getByText("Save this patch"));
  expect(JSON.parse(localStorage.getItem("saved")!)).toHaveLength(1);
  fireEvent.click(screen.getByText("Save all 4 patches"));
  expect(JSON.parse(localStorage.getItem("saved")!)).toHaveLength(4);
  expect(screen.getByText("All saved").closest("button")?.disabled).toBe(true);
  const album = {
    title: "Gish",
    album: "Gish",
    artist: "The Smashing Pumpkins",
    kind: "Album",
    year: "1991",
    art: "",
  };
  const fetcher = vi
    .fn()
    .mockResolvedValueOnce(Response.json([album]))
    .mockResolvedValueOnce(Response.json({ error: "Unavailable" }, { status: 503 }))
    .mockResolvedValueOnce(Response.json([example[1]]));
  vi.stubGlobal("fetch", fetcher);
  fireEvent.change(screen.getByLabelText("Find music"), { target: { value: "Gish" } });
  fireEvent.click(await screen.findByText("Gish"));
  await screen.findByRole("heading", { name: "Gish" });
  fireEvent.click(await screen.findByText("Enter manually"));
  fireEvent.change(screen.getByRole("textbox", { name: /one track per line/ }), {
    target: { value: "Siva\nCrush" },
  });
  fireEvent.click(screen.getByText("Generate album overview"));
  await screen.findByText("Save this patch");
  fireEvent.click(screen.getByText("All tracks"));
  await screen.findByText("Generate all 2 tracks");
  fireEvent.click(screen.getByText("Overview"));
  await screen.findByText("Save this patch");
  expect(fetcher).toHaveBeenCalledTimes(3);
  expect(JSON.parse(fetcher.mock.calls[2][1].body)).toMatchObject({
    track: album,
    config: { provider: "GLM", effort: "enabled" },
  });
  fireEvent.click(screen.getByRole("link", { name: /Saved/ }));
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  fireEvent.click(await screen.findByRole("button", { name: "Rename Fuzz Lead" }));
  fireEvent.change(screen.getByLabelText("Patch name"), { target: { value: "  Big lead  " } });
  fireEvent.click(screen.getByText("Rename"));
  expect(screen.getByText("Today · Big lead")).toBeTruthy();
  fireEvent.click(screen.getByText("Today · Chorus Fuzz"));
  await screen.findByRole("heading", { name: "Today" });
  expect(screen.getByRole("button", { name: /01 Big lead/ })).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: /01 Big lead/ }));
  fireEvent.click(await screen.findByText(/% match/));
  expect(screen.getByText("Lazaro · Sustain")).toBeTruthy();
  expect(JSON.parse(localStorage.getItem("current")!).patches[0].name).toBe("Big lead");
  expect(await screen.findByRole("heading", { name: "Today" })).toBeTruthy();
});
test("distinguishes the Scream OD Fat switch from a dial", () => {
  function overdrive(fat: number | string) {
    return parse(
      JSON.stringify([
        { ...example[0], blocks: [{ slot: "DST", model: "Scream OD", values: [60, 47, 48, fat] }] },
      ]),
    );
  }
  expect(() => overdrive(40)).toThrow();
  expect(overdrive("On")).toHaveLength(1);
});
