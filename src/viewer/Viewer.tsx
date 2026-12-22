import { Link, useNavigate, useSearch } from "@tanstack/react-router";
import { useSharedRecording } from "../features/share/useSharedRecording";
import type { Session } from "../features/patches/session";
import { RecordSleeve } from "../features/patches/RecordSleeve";
import { RigSettings } from "../features/patches/RigSettings";
import { SignalChain } from "../features/patches/SignalChain";
import { Cover } from "../ui/Cover";
import { Icon } from "../ui/Icon";

export function Viewer({ library }: { library: Session[] }) {
  const search = useSearch({ from: "__root__" });
  const shared = useSharedRecording();
  const entry = shared.active ? shared.data : library.find((item) => item.id === search.recording);
  const wrap = "mx-auto w-[92%] max-w-[1110px]";
  return (
    <>
      <header className="masthead">
        <div className={wrap + " flex items-center justify-between py-5"}>
          <Link
            to="/"
            search={{}}
            className="flex items-center gap-2.5 font-brand text-2xl tracking-[-.075em]"
          >
            <img src={import.meta.env.BASE_URL + "icon.svg"} alt="" className="size-9" />
            Tonebank
          </Link>
          <Link
            to="/"
            search={{}}
            className="flex items-center gap-2 text-sm font-bold hover:text-flame"
          >
            <Icon name="bookmark" size={18} /> Library
          </Link>
        </div>
      </header>
      <main className={wrap + " py-8"}>
        {entry ? (
          <Tone entry={entry} />
        ) : shared.active || search.recording ? (
          <p role="status">
            {shared.active && !shared.error ? "Opening patches…" : "This patch is unavailable."}
          </p>
        ) : (
          <>
            <h1 className="mb-6 font-display text-5xl font-extrabold uppercase">Library</h1>
            {!library.length && <p>No published patches yet.</p>}
            <div className="grid gap-3 sm:grid-cols-2">
              {library.map((item) => (
                <Link
                  key={item.id}
                  to="/"
                  search={{ recording: item.id }}
                  className="sheet flex min-w-0 items-center gap-4 p-4 hover:border-rust/50 hover:text-rust"
                >
                  <Cover song={item.track} />
                  <div className="min-w-0">
                    <strong className="block truncate">
                      {item.track.title} · {item.patches[0].name}
                    </strong>
                    <span className="block truncate text-sm text-pencil">{item.track.artist}</span>
                  </div>
                </Link>
              ))}
            </div>
          </>
        )}
      </main>
    </>
  );
}

function Tone({ entry }: { entry: Session }) {
  const search = useSearch({ from: "__root__" });
  const navigate = useNavigate();
  const { track, patches } = entry;
  const index = search.patch && patches[search.patch - 1] ? search.patch - 1 : entry.index;
  const patch = patches[index];
  const select = (patch: number, effect?: string) =>
    void navigate({
      to: "/",
      search: { ...search, patch: patch + 1, effect },
      hash: true,
      resetScroll: false,
    });
  return (
    <>
      <div className="flex items-center gap-5 sm:gap-7">
        <RecordSleeve track={track} />
        <div className="min-w-0 wrap-anywhere">
          <div className="font-bold">{track.artist}</div>
          <h1 className="my-2 font-display text-4xl leading-none font-extrabold uppercase sm:text-6xl">
            {track.title}
          </h1>
          <p className="text-sm text-pencil">
            {[track.kind === "Album" ? "Album" : track.album, track.year]
              .filter(Boolean)
              .join(" · ")}
          </p>
        </div>
      </div>
      <nav aria-label="Patches" className="my-6 flex gap-6 overflow-x-auto border-y border-ink/20">
        {patches.map((item, i) => (
          <button
            key={i}
            className="border-b-2 border-transparent py-4 text-sm font-bold whitespace-nowrap text-pencil hover:text-rust aria-pressed:border-flame aria-pressed:text-ink"
            aria-pressed={i === index}
            onClick={() => select(i, search.effect)}
          >
            {item.name}
          </button>
        ))}
      </nav>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_284px]">
        <SignalChain
          patch={patch}
          selectedSlot={search.effect}
          onSelect={(slot) => select(index, slot)}
        />
        <RigSettings patch={patch} />
      </div>
      <p className="my-6 flex gap-3 text-pencil">
        <Icon className="shrink-0 text-rust" name="music" />
        {patch.note}
      </p>
    </>
  );
}
