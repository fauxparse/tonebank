const graphics: Record<string, [string, string, string]> = {
  NR: ["Noise gate", "#78b8ff", "M2 22h12V6h24v16h12"],
  PRE: ["Pre effects", "#78b8ff", "M3 14h46M10 3l6 6 6-6M10 25l6-6 6 6M31 3l6 6 6-6M31 25l6-6 6 6"],
  DST: ["Distortion", "#ffa165", "M2 21h6L13 6h12l4 16h12l5-15h5"],
  EQ: ["Equalizer", "#72dfba", "M6 10v9M16 5v18M26 12v5M36 2v24M46 8v12"],
  DLY: ["Delay", "#bc9aff", "M4 2v24M12 4v20M20 6v16M28 8v12M36 10v8M44 12v4"],
  RVB: ["Reverb", "#f58ebc", "M1 14h4l2-6 4 13 4-19 4 24 4-21 4 18 4-15 4 12 4-9 4 6 3-3h5"],
  MOD: ["Modulation", "#57d4ed", "M1 14Q7 -8 14 14T27 14T40 14T53 14"],
};
export function effect(slot: string) {
  const [name, color, path] = graphics[slot] ?? [slot, "#78b8ff", graphics.MOD[2]];
  return { name, color, path };
}
