import type { Song } from "../shared/rig";
import { Icon } from "./Icon";
export function Cover({ song, large = false }: { song: Song; large?: boolean }) {
  return (
    <span
      className={
        "relative grid place-items-center shrink-0 overflow-hidden bg-zinc-800 " +
        (large
          ? "size-23 sm:size-36 rounded-xs shadow-[0_3px_8px_#201a1255,inset_0_0_0_1px_#fff5]"
          : "size-12 rounded-xs")
      }
    >
      <Icon name="record" />
      {song.art && (
        <img
          className="absolute inset-0 size-full object-cover"
          alt=""
          src={song.art === "/cover.jpg" ? import.meta.env.BASE_URL + "cover.jpg" : song.art}
          onError={(e) => (e.currentTarget.style.display = "none")}
          key={song.art}
        />
      )}
    </span>
  );
}
