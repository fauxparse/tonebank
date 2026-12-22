import type { Song, Patch } from "../../shared/rig";
import demo from "./example.json" with { type: "json" };
export type Session = {
  track: Song;
  patches: Patch[];
  id: string;
  index: number;
  originals?: Record<number, Patch>;
};
export const initial: Session = {
  id: "today",
  track: {
    title: "Today",
    collectionId: 721207206,
    artist: "The Smashing Pumpkins",
    album: "Siamese Dream",
    kind: "Song",
    year: "1993",
    art: "/cover.jpg",
  },
  patches: demo as Patch[],
  index: 0,
};
