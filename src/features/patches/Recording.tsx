import { ShareButton } from "../share/ShareButton";
import { useTonebank } from "../../app/useTonebank";
import { Button } from "../../ui/Button";
import { RecordSleeve } from "./RecordSleeve";

import { Icon } from "../../ui/Icon";
export function Recording() {
  const { session, request, choose, savedIndices, saveAll } = useTonebank();
  const { track, patches } = session;
  const allSaved = savedIndices.size === patches.length;
  return (
    <section className="reveal flex flex-wrap items-center gap-5 sm:gap-7">
      <RecordSleeve track={track} />
      <div className="min-w-0 flex-1 wrap-anywhere">
        <div className="text-sm font-bold tracking-tight sm:text-lg">{track.artist}</div>
        <h1
          data-long={track.title.length > 28}
          className="mt-0.5 mb-2 font-display data-[long=true]:text-[clamp(1.8rem,3.5vw,3rem)] text-[clamp(2.5rem,6vw,4.75rem)] font-extrabold uppercase leading-[.97] tracking-[-.02em] wrap-anywhere"
        >
          {track.title}
        </h1>
        <p className="flex items-center gap-2 text-sm text-pencil">
          <Icon name="record" size={17} />
          {track.kind === "Album" ? (
            "Album"
          ) : track.album ? (
            <button
              className="text-left underline decoration-ink/25 underline-offset-4 hover:text-rust"
              title="Open album"
              onClick={() => choose({ ...track, title: track.album, kind: "Album" })}
            >
              {track.album}
            </button>
          ) : (
            "Song"
          )}
          {track.year && " · " + track.year}
        </p>
      </div>
      <div className="flex w-full items-center gap-3 md:w-auto">
        <Button
          className="group"
          variant="secondary"
          title="Regenerate patches"
          aria-label="Regenerate patches"
          onClick={() => request(track)}
        >
          <Icon
            className="motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:rotate-180"
            name="refresh"
            size={18}
          />
        </Button>
        <ShareButton session={session} />
        {patches.length > 1 && (
          <Button
            className="min-w-36 flex-1 disabled:cursor-default disabled:opacity-70"
            disabled={allSaved}
            onClick={saveAll}
          >
            <Icon name={allSaved ? "check" : "bookmark"} size={18} />
            {allSaved ? "All saved" : "Save all " + patches.length + " patches"}
          </Button>
        )}
      </div>
    </section>
  );
}
