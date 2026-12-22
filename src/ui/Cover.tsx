import type { Song } from "../shared/rig";
import { Icon } from "./Icon";
export function Cover({ song, large = false }: { song: Song; large?: boolean }) {
  return (
    <span
      className={
        "relative grid place-items-center shrink-0 overflow-hidden bg-zinc-800 " +
        (large ? "size-23 sm:size-32 rounded-xl shadow-xl" : "size-12 rounded-lg")
      }
    >
      <Icon name="record" />
      {song.art && (
        <img
          className="absolute inset-0 size-full object-cover"
          alt=""
          src={song.art}
          onError={(e) => (e.currentTarget.style.display = "none")}
          key={song.art}
        />
      )}
    </span>
  );
}
