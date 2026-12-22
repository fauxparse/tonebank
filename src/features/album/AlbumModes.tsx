import { useNavigate } from "@tanstack/react-router";
import { useTonebank } from "../../app/useTonebank";
import type { Song } from "../../shared/rig";
import { sameAlbum } from "./useAlbum";

export function AlbumModes({ record, mode }: { record: Song; mode: "tracks" | "overview" }) {
  const { batch, generate, request, recall, choose, search } = useTonebank();
  const navigate = useNavigate();
  const pending =
    generate.isPending &&
    generate.variables.track.kind === "Album" &&
    sameAlbum(generate.variables.track, record);
  const overview = batch.album?.overview;
  function openOverview() {
    if (pending)
      void navigate({
        to: "/",
        search: { recording: generate.variables?.id, patch: 1, album: search.album },
      });
    else if (overview) recall(overview);
    else request(record);
  }
  const style =
    "rounded-sm px-3 py-2 text-sm font-bold text-pencil enabled:hover:text-rust aria-pressed:bg-ink aria-pressed:text-paper disabled:cursor-default";
  return (
    <nav
      aria-label="Album view"
      className="inline-flex rounded-md border border-ink/20 bg-ink/5 p-1"
    >
      <button
        className={style}
        aria-pressed={mode === "tracks"}
        disabled={mode === "tracks"}
        onClick={() => choose(record)}
      >
        All tracks
      </button>
      <button
        className={style}
        aria-pressed={mode === "overview"}
        disabled={mode === "overview"}
        onClick={openOverview}
      >
        {mode === "overview" || overview || pending ? "Overview" : "Generate album overview"}
      </button>
    </nav>
  );
}
