import { z } from "zod";
import { song, validatePatches } from "../../shared/rig.ts";
import type { Session } from "../patches/session";

// A public file contains exactly one tone. Never serialize the whole saved session.
const publication = z.strictObject({
  version: z.literal(1),
  track: song.strict(),
  patch: z.unknown(),
});

export function readPublication(value: unknown, id: string): Session {
  const { track, patch } = publication.parse(value);
  const patches = validatePatches([patch]);
  if (
    track.art &&
    track.art !== "/cover.jpg" &&
    !/^https:\/\/[a-z0-9.-]+\.mzstatic\.com\//i.test(track.art)
  )
    throw Error("Unexpected cover image URL");
  return { id, track, patches, index: 0 };
}

export function exportPatch(session: Session) {
  const { track, patches, index } = session;
  const {
    patches: [patch],
    track: metadata,
  } = readPublication({ version: 1, track, patch: patches[index] }, "export");
  const name =
    [track.artist, track.title, patch.name]
      .join("-")
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, "-")
      .slice(0, 75)
      .replace(/^-|-$/g, "") || "patch";
  return {
    name: name + ".json",
    contents: JSON.stringify({ version: 1, track: metadata, patch }, null, 2) + "\n",
  };
}

export function downloadPatch(session: Session) {
  const { name, contents } = exportPatch(session);
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([contents], { type: "application/json" }));
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
