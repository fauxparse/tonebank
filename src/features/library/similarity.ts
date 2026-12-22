import { defaultAmp, labels, type Block, type Patch } from "../../shared/rig";
import { parameter } from "../patches/parameters";
import type { Session } from "../patches/session";

// Relative influence on the sound. A quiet room or echo should not rule out
// an otherwise identical guitar and drive setup.
function weight(block: Block) {
  const mix = block.values[labels(block).indexOf("Mix")];
  switch (block.slot) {
    case "DST":
    case "AMP":
      return 5;
    case "EQ":
      return 1.6;
    case "NR":
    case "VOL":
      return 0.35;
    case "RVB":
    case "DLY":
      return typeof mix === "number" ? 0.3 + mix / 35 : 1.5;
    default:
      return 2;
  }
}

function controlDistance(block: Block, other: Block) {
  const distances = labels(block).map((key, i) => {
    const a = block.values[i],
      b = other.values[i];
    if (typeof a !== "number" || typeof b !== "number") return a === b ? 0 : 1;
    // A full penalty starts at a substantial audible change, not the dial maximum.
    const span = key.startsWith("Band ")
      ? 8
      : key.endsWith("Rate")
        ? 3
        : key === "Pre Delay"
          ? 80
          : /^Time( [AB])?$/.test(key)
            ? 250
            : 50;
    return Math.min(1, Math.abs(a - b) / span);
  });
  const mean = distances.reduce((a, b) => a + b, 0) / distances.length;
  return 0.55 * mean + 0.45 * Math.max(...distances);
}

export function similarity(a: Patch, b: Patch) {
  const left = new Map(a.blocks.map((block) => [block.slot, block]));
  const right = new Map(b.blocks.map((block) => [block.slot, block]));
  let total = 0,
    loss = 0;
  for (const slot of new Set([...left.keys(), ...right.keys()])) {
    const x = left.get(slot),
      y = right.get(slot);
    const importance = Math.max(x ? weight(x) : 0, y ? weight(y) : 0);
    total += importance;
    if (!x || !y || x.model !== y.model) loss += importance;
    else loss += importance * controlDistance(x, y);
  }
  const order = (p: Patch) =>
    p.blocks
      .filter((x) => left.has(x.slot) && right.has(x.slot))
      .map((x) => x.slot)
      .join(",");
  const orderPenalty = order(a) === order(b) ? 0 : 0.12;
  const guitar =
    (a.pickup === b.pickup ? 0 : 0.08) +
    0.012 * Math.abs(a.tone - b.tone) +
    0.02 * Math.abs(a.volume - b.volume);
  const x = a.amp ?? defaultAmp,
    y = b.amp ?? defaultAmp;
  const eqDifference =
    Math.abs(x.bass - y.bass) +
    Math.abs(x.mid - y.mid) +
    Math.abs(x.treble - y.treble) +
    Math.abs(x.reverb - y.reverb);
  const drive =
    x.channel !== y.channel ? 0.32 : x.channel === "Clean" ? 0 : Math.abs(x.gain - y.gain) * 0.035;
  return Math.max(0, 1 - loss / total - orderPenalty - guitar - drive - eqDifference * 0.015);
}

export function similarPatches(current: Session, saved: Session[]) {
  const patch = current.patches[current.index];
  return saved
    .filter((s) => s.id !== current.id || s.index !== current.index)
    .map((entry) => ({ entry, score: similarity(patch, entry.patches[entry.index]) }))
    .filter((match) => match.score >= 0.72)
    .sort((a, b) => b.score - a.score);
}

export function differences(current: Patch, saved: Patch) {
  const rows: { label: string; current: string | number; saved: string | number }[] = [];
  function compare(label: string, a: string | number, b: string | number) {
    if (a !== b) rows.push({ label, current: a, saved: b });
  }
  compare("Pickup", current.pickup, saved.pickup);
  compare("Guitar volume", current.volume, saved.volume);
  compare("Guitar tone", current.tone, saved.tone);
  const a = current.amp ?? defaultAmp,
    b = saved.amp ?? defaultAmp;
  compare("Amp channel", a.channel, b.channel);
  if (a.channel !== "Clean" || b.channel !== "Clean")
    compare("Amp gain", a.channel === "Clean" ? "—" : a.gain, b.channel === "Clean" ? "—" : b.gain);
  for (const key of ["bass", "mid", "treble", "reverb"] as const)
    compare("Amp " + key, a[key], b[key]);
  const chain = (p: Patch) => p.blocks.map((b) => b.slot + " " + b.model).join(" → ");
  compare("Signal chain", chain(current), chain(saved));
  for (const block of current.blocks) {
    const other = saved.blocks.find((b) => b.slot === block.slot && b.model === block.model);
    if (!other) continue;
    labels(block).forEach((key, i) => {
      const {
        label,
        scale: { unit },
      } = parameter(block.model, key, i);
      compare(block.model + " · " + label, block.values[i] + unit, other.values[i] + unit);
    });
  }
  return rows;
}
