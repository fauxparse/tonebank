import type { Song } from "../../shared/rig";
import { useTonebank } from "../../app/useTonebank";
import { Button } from "../../ui/Button";
import { Icon } from "../../ui/Icon";
import { Cover } from "../../ui/Cover";
import { AlbumModes } from "../album/AlbumModes";
import { SignalMeter } from "../../ui/SignalMeter";
import { Turntable } from "../../ui/Turntable";

export function Generation() {
  const { generate, request, returnToCurrent } = useTonebank();
  const song = generate.variables?.track;
  if (!song) return null;
  return (
    <GenerationPanel
      song={song}
      error={generate.error?.message}
      retry={() => request(song)}
      dismiss={returnToCurrent}
    />
  );
}

export function GenerationPanel({
  song,
  error,
  retry,
  dismiss,
  waiting = false,
}: {
  song: Song;
  error?: string;
  retry: () => void;
  dismiss: () => void;
  waiting?: boolean;
}) {
  return (
    <>
      {song.kind === "Album" && (
        <div className="mb-5 flex justify-end">
          <AlbumModes record={song} mode="overview" />
        </div>
      )}
      <section className="hardware reveal relative flex flex-col items-center gap-5 p-6 sm:flex-row sm:gap-9 sm:p-8">
        {!error ? <Turntable art={song.art} playing /> : <Cover song={song} />}
        <div className="min-w-0 flex-1 self-stretch content-center wrap-anywhere" role="status">
          <div className="text-sm font-bold text-muted">{song.artist}</div>
          <h2 className="mt-1 mb-3 font-display text-4xl leading-none font-extrabold uppercase">
            {song.title}
          </h2>
          {!error && <SignalMeter />}
          <p className="mt-3 text-sm text-muted">
            {error || (waiting ? "Queued after the current track…" : "Generating patches…")}
          </p>
        </div>
        {error && <Button onClick={retry}>Retry</Button>}
        <Button
          className="absolute top-2 right-2"
          variant="ghost"
          aria-label="Dismiss"
          onClick={dismiss}
        >
          <Icon name="close" />
        </Button>
      </section>
    </>
  );
}
