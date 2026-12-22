import { GenerationPanel } from "../patches/Generation";
import { SignalMeter } from "../../ui/SignalMeter";
import { AlbumModes } from "./AlbumModes";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { motion } from "motion/react";
import { useTonebank } from "../../app/useTonebank";
import { api } from "../../app/api";
import { Button } from "../../ui/Button";
import { Icon } from "../../ui/Icon";
import { Modal } from "../../ui/Modal";
import { LevelMeter } from "../patches/LevelMeter";
import { Turntable } from "../../ui/Turntable";
import { withSourceTrack, type TrackTitle } from "./useAlbum";
import type { Song } from "../../shared/rig";

export function AlbumPage() {
  const { batch, search } = useTonebank();
  const record = batch.album?.record;
  if (!record)
    return (
      <Link to="/" search={{ ...search, track: undefined }}>
        Back to patches
      </Link>
    );
  return <Album key={JSON.stringify(record)} record={record} />;
}

function Album({ record }: { record: Song }) {
  const { batch, recall, config, saved, saveAlbum, search } = useTonebank();
  const { album, running, active, pauseRequested } = batch;
  const hasTracks = !!album?.tracks.length;
  const [restarting, setRestarting] = useState(false);
  const manual = album?.manual ?? "";
  const [editing, setEditing] = useState(!!manual);
  const params = new URLSearchParams({ artist: record.artist, title: record.title });
  if (record.collectionId) params.set("id", String(record.collectionId));
  const lookup = useQuery({
    queryKey: ["tracks", params.toString()],
    queryFn: () => api<TrackTitle[]>("tracks?" + params),
    enabled: !editing && !hasTracks,
    staleTime: Infinity,
    retry: false,
  });
  useEffect(() => {
    if (lookup.data && album?.source) batch.resolveTracks(lookup.data);
  }, [lookup.data, album?.source, batch]);
  const list =
    lookup.data ??
    manual
      .split("\n")
      .map((x) => x.trim())
      .filter(Boolean)
      .map((title) => ({ title, artist: record.artist }));
  const tracks = hasTracks ? album.tracks : withSourceTrack(list, album?.source);
  const navigate = useNavigate();
  const selected = search.track === undefined ? undefined : search.track - 1;
  const setSelected = (index?: number) =>
    void navigate({
      to: "/album",
      search: { ...search, track: index === undefined ? undefined : index + 1 },
    });
  const target = selected === undefined ? undefined : tracks[selected];
  const result = target?.result;
  useEffect(() => {
    if (result) {
      recall(result, true);
    }
  }, [result, recall]);
  function openTrack(i: number) {
    const ready = tracks[i]?.result;
    if (ready) return recall(ready);
    batch.requestTrack(i, config, tracks);
    setSelected(i);
  }
  const busy = running || active >= 0 || batch.queued.length > 0;
  if (selected !== undefined && target) {
    const pending = active === selected || batch.queued.includes(selected);
    const back = () => setSelected(undefined);
    return (
      <>
        <button className="mb-5 flex items-center gap-2 text-sm font-bold text-rust" onClick={back}>
          <Icon name="back" size={16} />
          All tracks
        </button>
        <GenerationPanel
          song={{
            ...record,
            kind: "Song",
            album: record.title,
            title: target.title,
            artist: target.artist,
          }}
          waiting={pending && active !== selected}
          error={target.error || (!pending && !result ? "Generation stopped." : undefined)}
          retry={() => openTrack(selected)}
          dismiss={back}
        />
      </>
    );
  }
  const completed = tracks.flatMap((t) => (t.result ? [t.result] : []));
  const count = tracks.length;
  const remaining = count - completed.length;
  const allSaved = completed.every((s) =>
    s.patches.every((_, i) => saved.some((entry) => entry.id === s.id && entry.index === i)),
  );
  const failures = tracks.filter((t) => t.error).length;
  const progress = count ? completed.length / count : 0;
  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/"
          search={{ ...search, track: undefined }}
          className=" inline-flex items-center gap-2 text-sm font-bold text-rust"
        >
          <Icon name="back" size={16} />
          Back to patches
        </Link>
        <AlbumModes mode="tracks" record={record} />
      </div>
      <section className="hardware grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4 p-4 sm:gap-6 sm:p-6 md:grid-cols-[auto_minmax(0,1fr)_13rem]">
        <Turntable art={record.art} playing={busy} progress={progress} />
        <div className="min-w-0 flex-1 wrap-anywhere">
          <p className="text-sm font-bold text-muted">{record.artist}</p>
          <h1 className="mb-4 font-display text-3xl leading-none font-extrabold uppercase sm:text-5xl">
            {record.title}
          </h1>
          <div className="flex h-6 items-center justify-between gap-2">
            <p role="status" className="lettering max-sm:text-[10px] max-sm:tracking-normal">
              {lookup.isFetching
                ? "Loading tracks…"
                : count
                  ? completed.length + " / " + count + " tracks ready"
                  : "Track list"}
            </p>
            {busy && (
              <div className="hidden lg:block">
                <LevelMeter />
              </div>
            )}
          </div>
          <div
            className="my-3 h-2 overflow-hidden rounded-xs bg-black/50"
            role="progressbar"
            aria-label="Tracks ready"
            aria-valuenow={completed.length}
            aria-valuemax={count || 1}
          >
            <motion.div
              className="h-full bg-flame"
              initial={false}
              animate={{ width: progress * 100 + "%" }}
            />
          </div>
          <p className="h-10 overflow-hidden text-sm leading-5 text-muted line-clamp-2">
            {active >= 0
              ? String(active + 1).padStart(2, "0") + " · " + tracks[active].title
              : remaining > 0
                ? config.provider + " · One request per track"
                : count
                  ? "Album complete"
                  : null}
          </p>
        </div>
        <div className="col-span-full grid grid-cols-1 gap-3 sm:grid-cols-2 md:col-span-1 md:grid-cols-1">
          <Button
            className="w-full disabled:cursor-default disabled:opacity-60"
            disabled={running ? pauseRequested : !count}
            onClick={() =>
              running
                ? batch.pause()
                : remaining
                  ? batch.start(config, tracks)
                  : setRestarting(true)
            }
          >
            {running
              ? pauseRequested
                ? "Pausing…"
                : "Pause after track"
              : !count
                ? "Generate tracks"
                : !hasTracks && !completed.length
                  ? "Generate all " + count + " tracks"
                  : !remaining
                    ? "Regenerate album"
                    : failures === remaining
                      ? "Retry failed tracks"
                      : "Resume album"}
          </Button>
          <Button
            disabled={!completed.length || allSaved}
            className="w-full disabled:cursor-default disabled:opacity-60"
            variant="secondary"
            onClick={() => saveAlbum(completed)}
          >
            <Icon name={completed.length && allSaved ? "check" : "bookmark"} size={16} />
            {completed.length && allSaved
              ? "Saved"
              : remaining
                ? "Save ready tracks"
                : "Save album"}
          </Button>
        </div>
      </section>
      {!hasTracks && lookup.isError && !lookup.isFetching && !editing && (
        <div className="mt-6 flex flex-wrap items-center gap-4">
          Track list unavailable.
          <Button variant="secondary" onClick={() => void lookup.refetch()}>
            Try again
          </Button>
          <button className="font-bold text-rust" onClick={() => setEditing(true)}>
            Enter manually
          </button>
        </div>
      )}
      {!hasTracks && editing && (
        <label className="mt-6 block font-bold">
          Enter one track per line
          <textarea
            className="mt-2 block w-full rounded border border-ink/30 bg-white/50 p-3 font-normal"
            rows={5}
            value={manual}
            onChange={(e) => batch.setManual(e.target.value)}
          />
        </label>
      )}
      <div className="mt-6 flex h-9 items-center justify-between border-b border-ink/25">
        <h2 className="lettering">Track list</h2>
        {hasTracks && !!remaining && (
          <button
            disabled={busy}
            title={busy ? "Pause before restarting" : undefined}
            onClick={() => setRestarting(true)}
            className="text-sm font-bold text-rust disabled:cursor-default disabled:opacity-50"
          >
            Start over
          </button>
        )}
      </div>
      <ol className="divide-y divide-ink/15">
        {tracks.map((song, i) => {
          const { result, error } = song;
          return (
            <li key={i}>
              <button
                className="flex w-full items-center gap-4 py-3.5 text-left hover:text-rust"
                onClick={() => openTrack(i)}
              >
                <span className="lettering text-pencil">{String(i + 1).padStart(2, "0")}</span>
                <span className="min-w-0 flex-1 font-bold wrap-anywhere">
                  {song.title}
                  {error && <small className="block font-normal text-rust">{error}</small>}
                </span>
                {result ? (
                  <span className="flex items-center gap-2 text-sm font-semibold text-rust">
                    {result.patches.length} {result.patches.length === 1 ? "patch" : "patches"} →
                  </span>
                ) : active === i ? (
                  <span className="flex items-center gap-3">
                    <SignalMeter compact />
                    <span className="lettering text-rust max-sm:sr-only">Generating</span>
                  </span>
                ) : error ? (
                  <span className="lettering text-rust">Retry →</span>
                ) : running || batch.queued.includes(i) ? (
                  <span className="lettering text-pencil">Queued →</span>
                ) : (
                  <span className="text-sm font-semibold text-rust">Generate →</span>
                )}
              </button>
            </li>
          );
        })}
      </ol>
      {restarting && (
        <Modal title="Regenerate album?" close={() => setRestarting(false)}>
          <p className="text-sm text-muted">
            Generate {count} tracks again with {config.provider}? This replaces unsaved track
            results. Saved patches and the overview stay available.
          </p>
          <Button
            className="mt-5"
            onClick={() => {
              batch.restart(config, tracks);
              setRestarting(false);
            }}
          >
            Generate again
          </Button>
        </Modal>
      )}
    </>
  );
}
