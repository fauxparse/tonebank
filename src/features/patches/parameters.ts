import { bands } from "./bands";

export type Scale = { min: number; max: number; step: number; unit: string };
export const rigScale: Scale = { min: 0, max: 10, step: 0.1, unit: "" };
export function parameter(model: string, key: string, index: number) {
  const band = bands[model]?.[index];
  let scale: Scale = { min: 0, max: 100, step: 1, unit: "" };
  if (band) scale = { min: -12, max: 12, step: 0.5, unit: " dB" };
  else if (key.endsWith("Rate")) scale = { min: 0, max: 10, step: 0.01, unit: " Hz" };
  else if (/^Time( [AB])?$/.test(key) || key === "Pre Delay")
    scale = { min: 0, max: key === "Pre Delay" ? 200 : 2000, step: 1, unit: " ms" };
  else if (key === "Time R%") scale = { min: 0, max: 200, step: 1, unit: "%" };
  else if (key.endsWith("Pitch")) scale = { min: -24, max: 24, step: 1, unit: "" };
  else if (key === "Detune" || key === "Fine") scale = { min: -100, max: 100, step: 1, unit: "" };
  else if (model === "C-Chorus" && key === "Mode") scale = { min: 1, max: 4, step: 1, unit: "" };
  return { label: band || key, band, scale };
}
export function clamp(value: number, scale: Scale) {
  const stepped = Number((Math.round(value / scale.step) * scale.step).toFixed(2));
  return Math.max(scale.min, Math.min(scale.max, stepped));
}
