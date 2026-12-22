import { test, expect } from "vitest";
import { initial } from "../src/features/patches/session";
import { differences, similarity, similarPatches } from "../src/features/library/similarity";
import { defaultAmp } from "../src/shared/rig";
const lead = initial.patches[0];
test("ranks related sounds across recordings without matching on the name", () => {
  const alternate = structuredClone(initial);
  alternate.id = "other-track";
  alternate.track.title = "Cherub Rock";
  alternate.patches[0].name = "Main riff";
  alternate.patches[0].blocks[1].values[0] = 86;
  const exact = { ...initial, id: "another" };
  const clean = { ...initial, index: 1 };
  const matches = similarPatches(initial, [initial, alternate, clean, exact]);
  expect(matches.map((x) => x.entry.id)).toEqual(["another", "other-track"]);
  expect(matches[0].score).toBe(1);
  expect(differences(lead, alternate.patches[0])).toEqual([
    { label: "Lazaro · Sustain", current: "91", saved: "86" },
  ]);
});
test("allows subtle ambience differences but rejects a major change in drive", () => {
  const dry = { ...lead, blocks: lead.blocks.filter((b) => b.slot !== "DLY") };
  expect(similarity(lead, dry)).toBeGreaterThan(0.8);
  const quiet = structuredClone(lead);
  quiet.blocks[1].values[0] = 10;
  expect(similarity(lead, quiet)).toBeLessThan(0.72);
  expect(similarity(lead, quiet)).toBeCloseTo(similarity(quiet, lead));
});
test("compares the order, pickup, EQ and delay units", () => {
  const changed = structuredClone(lead);
  changed.pickup = "Neck";
  changed.blocks[2].values[0] = -2;
  changed.blocks[3].values[2] = 380;
  changed.blocks.reverse();
  expect(similarity(lead, changed)).toBeLessThan(0.8);
  expect(differences(lead, changed).map((row) => row.saved)).toEqual([
    "Neck",
    expect.stringContaining("Plate → DLY Tape"),
    "-2 dB",
    "380 ms",
  ]);
});
test("compares edited amp settings against the original clean rig", () => {
  expect(similarity(lead, { ...lead, amp: defaultAmp })).toBe(1);
  const drive = { ...lead, amp: { ...defaultAmp, channel: "Drive 1" as const, gain: 7, bass: 4 } };
  expect(similarity(lead, drive)).toBeLessThan(0.72);
  expect(differences(lead, drive)).toEqual([
    { label: "Amp channel", current: "Clean", saved: "Drive 1" },
    { label: "Amp gain", current: "—", saved: 7 },
    { label: "Amp bass", current: 5, saved: 4 },
  ]);
});
