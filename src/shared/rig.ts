import bank from "./bank.json" with { type: "json" };
import { z } from "zod";
export const catalog: Record<string, Record<string, string>> = bank;
export const song = z.object({
  collectionId: z.number().int().positive().optional(),
  title: z.string().max(300),
  artist: z.string().max(300),
  album: z.string().max(300),
  kind: z.enum(["Song", "Album"]),
  art: z.string().max(600),
  year: z.string(),
});
export type Song = z.infer<typeof song>;
export const settings = z.object({
  provider: z.enum(["Codex", "Claude", "GLM"]),
  model: z.string().regex(/^[a-zA-Z0-9][\w.:/-]{0,99}$|^$/),
  effort: z.enum(["low", "medium", "high", "enabled", "disabled"]),
});
export type Settings = z.infer<typeof settings>;
const block = z.object({
  slot: z.string(),
  model: z.string(),
  values: z.array(z.union([z.number(), z.string().max(32)])),
});
export type Block = z.infer<typeof block>;
export function labels({ slot, model }: Block) {
  return (
    catalog[slot]?.[model]?.split(",").filter((x) => x !== "Sync" || !model.endsWith("Chorus")) ??
    []
  );
}
const level = z.number().min(0).max(10);
const amp = z.object({
  channel: z.enum(["Clean", "Drive 1", "Drive 2"]),
  bass: level,
  mid: level,
  treble: level,
  reverb: level,
  gain: level,
});
export type Amp = z.infer<typeof amp>;
export const defaultAmp: Amp = { channel: "Clean", bass: 5, mid: 5, treble: 5, reverb: 0, gain: 5 };
export const patches = z
  .array(
    z.object({
      name: z.string().min(1),
      note: z.string(),
      pickup: z.enum(["Bridge", "Neck", "Both"]),
      volume: level,
      tone: level,
      amp: amp.optional(),
      blocks: z.array(block).min(1).max(12),
    }),
  )
  .min(1)
  .max(5);
export type Patch = z.infer<typeof patches>[number];
export function parse(raw: string) {
  return validatePatches(JSON.parse(raw.slice(raw.indexOf("["), raw.lastIndexOf("]") + 1)));
}

export function validatePatches(data: unknown) {
  const result = patches.parse(data);
  for (const patch of result) {
    const used = new Set();
    for (const b of patch.blocks) {
      if (
        !Object.hasOwn(catalog, b.slot) ||
        !Object.hasOwn(catalog[b.slot], b.model) ||
        used.has(b.slot) ||
        labels(b).length !== b.values.length
      )
        throw Error("Invalid effect or control count for " + b.model + ". Try again.");
      used.add(b.slot);
      labels(b).forEach((key, i) => {
        const v = b.values[i];
        if (
          /^(Gain|Volume|Sustain|Depth|Tone|Filter|Mix|Feedback|Clipping|Bass|Middle|Treble)$/.test(
            key,
          ) &&
          (typeof v !== "number" || v < 0 || v > 100)
        )
          throw Error("Invalid " + key + " for " + b.model);
        if (key.startsWith("Band ") && typeof v !== "number") throw Error("Invalid EQ band");
        if (
          /Sync|Trail|^Fat$|^Bright$|^Activate$|^\+3dB$/.test(key) &&
          !["On", "Off"].includes(String(v))
        )
          throw Error("Invalid switch for " + b.model);
        if (
          key === "Rate" &&
          b.model.endsWith("Chorus") &&
          (typeof v !== "number" || v < 0 || v > 10)
        )
          throw Error("Invalid chorus rate");
      });
    }
  }
  return result;
}
