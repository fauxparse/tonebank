import { DownloadPatch } from "../library/DownloadPatch";
import { Finder } from "../search/Finder";
import { Link } from "@tanstack/react-router";
import { SimilarPatches } from "../library/SimilarPatches";
import { Generation } from "./Generation";
import { AlbumModes } from "../album/AlbumModes";
import { motion } from "motion/react";
import { useTonebank } from "../../app/useTonebank";
import { Recording } from "./Recording";
import { SignalChain } from "./SignalChain";
import { RigSettings } from "./RigSettings";
import { Icon } from "../../ui/Icon";

export function Workspace() {
  const {
    batch,
    shared,
    choose,
    session,
    selectPatch,
    selectEffect,
    search,
    missing,
    returnToCurrent,
    editPatch,
    original,
    resetPatch,
    generating,
    savedIndices,
    isSaved,
    toggleSave,
  } = useTonebank();
  const { patches, index, id } = session;
  const patch = patches[index];
  if (shared.active && !shared.data)
    return shared.error ? (
      <section role="alert" className="mx-auto mt-24 max-w-md text-center">
        <p>This share link is incomplete or unsupported.</p>
        <Link to="/" search={{}} className="mt-3 inline-block text-rust underline">
          Back to Tonebank
        </Link>
      </section>
    ) : (
      <p role="status" className="mt-24 text-center text-pencil">
        Opening patches…
      </p>
    );
  if (!search.recording)
    return (
      <section className="mx-auto mt-[clamp(3rem,20dvh,14rem)] max-w-xl">
        <h1 className="sr-only">Find music</h1>
        <Finder choose={choose} standalone />
      </section>
    );
  if (generating) return <Generation />;
  if (missing)
    return (
      <section>
        <p>This recording is unavailable in this browser.</p>
        <button className="mt-3 text-rust underline" onClick={returnToCurrent}>
          Back to patches
        </button>
      </section>
    );
  return (
    <>
      {session.track.kind === "Album" ? (
        <div className="mb-5 flex justify-end">
          <AlbumModes record={session.track} mode="overview" />
        </div>
      ) : (
        batch.album &&
        batch.album.tracks.length > 0 && (
          <Link
            to="/album"
            search={{ ...search, track: undefined }}
            onClick={() => batch.cacheSession(session)}
            className="mb-4 flex w-fit items-center gap-2 text-sm font-bold text-rust hover:underline"
          >
            <Icon name="record" size={18} />
            {batch.album.record.title} · {batch.album.tracks.filter((t) => t.result).length}/
            {batch.album.tracks.length} tracks
          </Link>
        )
      )}
      <Recording />
      <div className="mt-6 mb-5 flex flex-wrap items-center justify-between gap-x-4 border-y border-ink/20">
        <nav
          aria-label="Patches"
          className="flex w-full min-w-0 gap-5 overflow-x-auto sm:flex-1 sm:gap-8"
        >
          {patches.map((p, i) => (
            <button
              key={i}
              aria-label={`0${i + 1} ${p.name}${session.originals?.[i] ? ", edited" : ""}${savedIndices.has(i) ? ", saved" : ""}`}
              aria-pressed={index === i}
              onClick={() => selectPatch(i)}
              className="relative flex items-center gap-2.5 group px-0.5 py-4 text-sm font-bold whitespace-nowrap text-pencil transition-colors hover:text-rust aria-pressed:text-ink"
            >
              <span className="rounded-xs px-1.5 py-0.5 font-mono text-xs transition-colors bg-ink/8 group-aria-pressed:bg-flame group-aria-pressed:text-ink">
                0{i + 1}
              </span>
              {p.name}
              {session.originals?.[i] && (
                <span
                  aria-label="Edited"
                  title="Edited"
                  className="size-1.5 rounded-full bg-flame"
                />
              )}
              {savedIndices.has(i) && <Icon name="bookmark" size={14} className="text-rust" />}
              {index === i && (
                <motion.span
                  layoutId="patch"
                  className="absolute inset-x-0 bottom-0 h-0.75 bg-flame"
                />
              )}
            </button>
          ))}
        </nav>
        {original && (
          <button
            className="flex items-center gap-1.5 text-sm font-semibold text-pencil hover:text-rust"
            title="Restore the generated settings"
            onClick={resetPatch}
          >
            <Icon name="refresh" size={15} />
            Reset tone
          </button>
        )}
        <div className="ml-auto flex items-center gap-1">
          <button
            onClick={toggleSave}
            aria-pressed={isSaved}
            title={isSaved ? "Remove " + patch.name + " from saved patches" : "Save " + patch.name}
            className="flex items-center gap-2 py-3 text-sm font-bold text-rust hover:text-ink"
          >
            <Icon name={isSaved ? "check" : "bookmark"} size={17} />
            {isSaved ? "Patch saved" : "Save this patch"}
          </button>
          {isSaved && <DownloadPatch session={session} inline />}
        </div>
      </div>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_284px]">
        <SignalChain
          selectedSlot={search.effect}
          onSelect={selectEffect}
          key={id}
          patch={patch}
          original={original}
          onChange={editPatch}
        />
        <RigSettings patch={patch} onChange={editPatch} />
      </div>
      <p className="mt-6 flex items-start gap-3 text-[15px] leading-relaxed text-pencil">
        <Icon className="shrink-0 text-rust" name="music" />
        {patch.note}
      </p>
      <SimilarPatches />
    </>
  );
}
