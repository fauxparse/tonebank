import { useTonebank } from "../../app/useTonebank";
import { Button } from "../../ui/Button";
import { Cover } from "../../ui/Cover";
import { Icon } from "../../ui/Icon";
export function Recording() {
  const {
    session: { track },
    request,
    isSaved,
    toggleSave,
  } = useTonebank();
  return (
    <section className="relative isolate flex flex-wrap items-center gap-5 overflow-hidden rounded-2xl border border-white/10 bg-panel p-4 sm:gap-7 sm:p-6">
      {track.art && (
        <img
          alt=""
          src={track.art}
          className="absolute inset-0 -z-20 size-full scale-125 object-cover opacity-35 blur-3xl"
        />
      )}
      <div className="absolute inset-0 -z-10 bg-linear-to-r from-black/5 via-[#16171d]/60 to-[#16171d]" />
      <Cover song={track} large />
      <div className="min-w-0 flex-1">
        <div className="text-sm font-medium text-white/85 sm:text-base">{track.artist}</div>
        <h1 className="my-1 text-3xl leading-tight font-bold tracking-[-.045em] wrap-anywhere sm:text-[42px]">
          {track.title}
        </h1>
        <p className="flex items-center gap-2 text-sm text-white/65">
          <Icon name="record" size={17} />
          {track.kind === "Album" ? "Album" : track.album || "Song"}
          {track.year && " · " + track.year}
        </p>
      </div>
      <div className="flex w-full items-center gap-3 sm:w-auto">
        <Button
          variant="secondary"
          title="Regenerate patches"
          aria-label="Regenerate patches"
          onClick={() => request(track)}
        >
          <Icon name="refresh" size={18} />
        </Button>
        <Button className="flex-1" onClick={toggleSave}>
          <Icon name={isSaved ? "check" : "bookmark"} size={18} />
          {isSaved ? "Saved" : "Save patch"}
        </Button>
      </div>
    </section>
  );
}
