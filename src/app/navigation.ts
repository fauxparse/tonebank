import { z } from "zod";
import type { Session } from "../features/patches/session";
import type { Song } from "../shared/rig";

const position = z.number().int().positive().optional().catch(undefined);
const key = z.string().min(1).max(700).optional().catch(undefined);
export const locationSchema = z.object({
  recording: key,
  patch: position,
  effect: key,
  album: z.string().min(1).max(4000).optional().catch(undefined),
  track: position,
});
export type LocationSearch = z.infer<typeof locationSchema>;

export function albumId(record: Song) {
  return record.collectionId
    ? "itunes-" + record.collectionId
    : "manual-" + JSON.stringify([record.artist, record.title]);
}

export function recordingSearch(entry: Session, album?: string): LocationSearch {
  return { recording: entry.id, patch: entry.index + 1, album };
}

// Keep unsaved results available to browser history without adding them to the library.
export function remember(entry: Session) {
  sessionStorage.setItem("recording:" + entry.id, JSON.stringify(entry));
}

export function lookupRecording(id: string | undefined): Session | undefined {
  return id
    ? (JSON.parse(sessionStorage.getItem("recording:" + id) ?? "null") ?? undefined)
    : undefined;
}
