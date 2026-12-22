import { useState, useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import {
  createRouter,
  RouterProvider,
  createRootRoute,
  createRoute,
  Link,
  useLocation,
  useNavigate,
} from "@tanstack/react-router";
import { QueryClient, QueryClientProvider, useQuery, useMutation } from "@tanstack/react-query";
import {
  Bookmark,
  Settings2,
  Search,
  RefreshCw,
  X,
  Guitar,
  Speaker,
  ChevronDown,
  ArrowLeft,
  Trash2,
  AudioLines,
  LoaderCircle,
  Check,
  Plus,
  Disc3,
} from "lucide-react";
import { motion } from "motion/react";
import { Button } from "./Button";
import { labels, type Block, type Song, type Patch, type Settings } from "./rig";
import demo from "./example.json";
import "@fontsource-variable/inter";
import "@fontsource/ibm-plex-mono/500.css";
import "./style.css";

type Session = { track: Song; patches: Patch[]; id: string; index: number };
const initial: Session = {
  id: "today",
  track: {
    title: "Today",
    artist: "The Smashing Pumpkins",
    album: "Siamese Dream",
    kind: "Song",
    year: "1993",
    art: "/cover.jpg",
  },
  patches: demo as Patch[],
  index: 0,
};
function useStored<T>(key: string, fallback: T): [T, (next: T) => void] {
  const [value, set] = useState<T>(
    () => JSON.parse(localStorage.getItem(key) ?? "null") ?? fallback,
  );
  return [
    value,
    (next) => {
      localStorage.setItem(key, JSON.stringify(next));
      set(next);
    },
  ];
}
async function api<T>(url: string, body?: unknown): Promise<T> {
  const r = await fetch(
    "/api/" + url,
    body
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }
      : {},
  );
  const data = await r.json();
  if (!r.ok) throw Error(data.error);
  return data;
}
function Cover({ song }: { song: Song }) {
  return (
    <span className="cover">
      <Disc3 />
      {song.art && (
        <img
          alt=""
          src={song.art}
          onError={(e) => (e.currentTarget.style.display = "none")}
          key={song.art}
        />
      )}
    </span>
  );
}
function Modal({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <section>
        <div className="flex items-center justify-between mb-5">
          <h2>{title}</h2>
          <button onClick={close} aria-label="Close">
            <X />
          </button>
        </div>
        {children}
      </section>
    </dialog>
  );
}
function Config({ config, save }: { config: Settings; save: (v: Settings) => void }) {
  const [draft, set] = useState(config);
  const glm = draft.provider === "GLM";
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        save(draft);
      }}
    >
      <label>
        Provider
        <select
          value={draft.provider}
          onChange={(e) =>
            set({
              provider: e.target.value as Settings["provider"],
              model: "",
              effort: e.target.value === "GLM" ? "enabled" : "medium",
            })
          }
        >
          <option>Codex</option>
          <option>Claude</option>
          <option>GLM</option>
        </select>
      </label>
      <label>
        Model
        <input
          pattern="[a-zA-Z0-9][a-zA-Z0-9._:\/\-]{0,99}"
          value={draft.model}
          onChange={(e) => set({ ...draft, model: e.target.value })}
          placeholder={glm ? "glm-5.4" : "CLI default"}
          list="models"
        />
      </label>
      <datalist id="models">
        {(glm
          ? ["glm-5.4", "glm-4.7"]
          : draft.provider === "Claude"
            ? ["sonnet", "opus", "haiku"]
            : ["gpt-5.4", "gpt-5.3-codex"]
        ).map((x) => (
          <option key={x}>{x}</option>
        ))}
      </datalist>
      <label>
        {glm ? "Thinking" : "Reasoning effort"}
        <select
          value={draft.effort}
          onChange={(e) => set({ ...draft, effort: e.target.value as Settings["effort"] })}
        >
          {(glm ? ["enabled", "disabled"] : ["low", "medium", "high"]).map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
      </label>
      <p>
        {glm
          ? "Uses ZAI_API_KEY from .env.local."
          : `Uses your local ${draft.provider} CLI sign-in.`}
      </p>
      <Button className="primary mt-6">Apply settings</Button>
    </form>
  );
}
function Finder({ choose }: { choose: (song: Song) => void }) {
  const [q, set] = useState(""),
    [term, debounce] = useState(""),
    [open, show] = useState(false),
    [manual, edit] = useState(false),
    [pos, focus] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const id = setTimeout(() => debounce(q.trim()), 350);
    return () => clearTimeout(id);
  }, [q]);
  useEffect(() => {
    function shortcut(e: KeyboardEvent) {
      if (
        e.key === "/" &&
        !document.querySelector("dialog") &&
        document.activeElement !== input.current
      ) {
        e.preventDefault();
        input.current?.focus();
      }
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, []);
  const results = useQuery({
    queryKey: ["search", term],
    queryFn: () => api<Song[]>("search?q=" + encodeURIComponent(term)),
    enabled: term.length > 1,
    staleTime: 600000,
    retry: false,
  });
  const items = term === q.trim() ? results.data || [] : [];
  function select(t: Song) {
    set("");
    show(false);
    edit(false);
    input.current?.blur();
    choose(t);
  }
  return (
    <div
      className="finder"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) show(false);
      }}
    >
      <Search size={21} />
      <input
        ref={input}
        aria-label="Find music"
        placeholder="Search by artist, song or album"
        value={q}
        onFocus={() => show(true)}
        onChange={(e) => {
          set(e.target.value);
          show(true);
          focus(0);
        }}
        onKeyDown={(e) => {
          if (e.key === "Escape") show(false);
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            show(true);
            const i = Math.max(0, Math.min(items.length, pos + (e.key === "ArrowDown" ? 1 : -1)));
            focus(i);
            document.getElementById("r" + i)?.scrollIntoView({ block: "nearest" });
          }
          if (e.key === "Enter" && q.trim()) {
            if (items[pos]) select(items[pos]);
            else edit(true);
          }
        }}
      />
      {q ? (
        <button onClick={() => set("")}>
          <X />
        </button>
      ) : (
        <kbd>/</kbd>
      )}
      {open && q.trim() && (
        <div className="results">
          {!items.length && (
            <p>
              {q.trim().length < 2
                ? "Type another character"
                : results.isFetching || term !== q.trim()
                  ? "Searching…"
                  : results.error?.message || "No matches"}
            </p>
          )}
          {items.map((s, i) => (
            <button
              id={"r" + i}
              key={i}
              className={i === pos ? "highlight" : ""}
              onClick={() => select(s)}
            >
              <Cover song={s} />
              <span className="min-w-0">
                <strong className="block truncate">{s.title}</strong>
                <small className="block truncate">
                  {s.artist} · {s.kind === "Song" ? s.album : s.year}
                </small>
              </span>
              <small className="ml-auto">{s.kind}</small>
            </button>
          ))}
          <button className="manual" id={"r" + items.length} onClick={() => edit(true)}>
            <Plus /> Enter manually
          </button>
        </div>
      )}
      {manual && (
        <Modal title="Enter recording" close={() => edit(false)}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              const title = String(f.get("title"));
              select({
                title,
                artist: String(f.get("artist")),
                album: f.get("kind") === "Album" ? title : "",
                kind: f.get("kind") as Song["kind"],
                year: "",
                art: "",
              });
            }}
          >
            <label>
              Type
              <select name="kind">
                <option>Song</option>
                <option>Album</option>
              </select>
            </label>
            <label>
              Title
              <input required name="title" defaultValue={q} />
            </label>
            <label>
              Artist
              <input required name="artist" />
            </label>
            <Button className="primary">Generate patches</Button>
          </form>
        </Modal>
      )}
    </div>
  );
}
const graphics: Record<string, [string, string, string]> = {
  NR: ["Noise gate", "#78b8ff", "M2 22h12V6h24v16h12"],
  PRE: ["Pre effects", "#78b8ff", "M3 14h46M10 3l6 6 6-6M10 25l6-6 6 6M31 3l6 6 6-6M31 25l6-6 6 6"],
  DST: ["Distortion", "#ffa165", "M2 21h6L13 6h12l4 16h12l5-15h5"],
  EQ: ["Equalizer", "#72dfba", "M6 10v9M16 5v18M26 12v5M36 2v24M46 8v12"],
  DLY: ["Delay", "#bc9aff", "M4 2v24M12 4v20M20 6v16M28 8v12M36 10v8M44 12v4"],
  RVB: ["Reverb", "#f58ebc", "M1 14h4l2-6 4 13 4-19 4 24 4-21 4 18 4-15 4 12 4-9 4 6 3-3h5"],
  MOD: ["Modulation", "#57d4ed", "M1 14Q7 -8 14 14T27 14T40 14T53 14"],
};
const bands: Record<string, string[]> = {
  "Guitar EQ 1": ["125 Hz", "400 Hz", "800 Hz", "1.6 kHz", "4 kHz"],
  "Guitar EQ 2": ["100 Hz", "500 Hz", "1 kHz", "3 kHz", "6 kHz"],
  "Bass EQ 1": ["33 Hz", "150 Hz", "600 Hz", "2 kHz", "8 kHz"],
  "Mess EQ": ["80 Hz", "240 Hz", "750 Hz", "2.2 kHz", "6.6 kHz"],
};
function controls(b: Block) {
  return labels(b).map((label, i) => {
    const value = b.values[i],
      band = bands[b.model]?.[i];
    const unit = band
      ? " dB"
      : label.endsWith("Rate")
        ? " Hz"
        : /^(Pre Delay|Time( [AB])?)$/.test(label)
          ? " ms"
          : "";
    const ratio = band
      ? (Number(value) + 12) / 24
      : Number(value) /
        (unit === " Hz" ? 10 : unit === " ms" ? (label === "Pre Delay" ? 200 : 2000) : 100);
    return (
      <div className="dial" key={i}>
        {typeof value === "number" ? (
          <div
            className="arc"
            style={
              {
                "--turn": Math.round(280 * Math.min(1, Math.max(0, ratio))) + "deg",
              } as CSSProperties
            }
          >
            <div className="knob">
              <i />
            </div>
          </div>
        ) : (
          <div className="switch">
            <i className={value === "On" ? "on" : ""} />
          </div>
        )}
        <strong>{band || label}</strong>
        <code>
          {band && Number(value) > 0 ? "+" : ""}
          {value}
          {unit}
        </code>
      </div>
    );
  });
}
function Board({ patch }: { patch: Patch }) {
  const [active, change] = useState(
    Math.max(
      0,
      patch.blocks.findIndex((b) => b.slot === "DST"),
    ),
  );
  const selected = patch.blocks[active];
  return (
    <>
      <div className="grid gap-5 lg:grid-cols-[1fr_285px]">
        <section className="panel min-w-0">
          <div className="flex items-center justify-between">
            <h2>Signal chain</h2>
            <small className="mono">VALETON GP-150</small>
          </div>
          <div className="chain">
            {patch.blocks.map((b, i) => {
              const [, color, path] = graphics[b.slot] || graphics.MOD;
              return (
                <button
                  key={i}
                  style={{ "--color": color } as CSSProperties}
                  aria-pressed={active === i}
                  onClick={() => change(i)}
                >
                  <span className="mono">
                    <i />
                    {b.slot}
                  </span>
                  <svg
                    width="50"
                    height="26"
                    viewBox="0 0 52 28"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d={path} />
                  </svg>
                  <strong>{b.model}</strong>
                </button>
              );
            })}
          </div>
          <motion.div
            key={active}
            initial={{ opacity: 0.4 }}
            animate={{ opacity: 1 }}
            className="detail"
            style={{ "--color": graphics[selected.slot]?.[1] || "#57d4ed" } as CSSProperties}
          >
            <div className="flex items-center gap-3">
              <h2>{selected.model}</h2>
              <span className="badge">{graphics[selected.slot]?.[0] || selected.slot}</span>
              <small className="ml-auto mono">
                {active + 1} / {patch.blocks.length}
              </small>
            </div>
            <div className="dials">{controls(selected)}</div>
          </motion.div>
        </section>
        <aside className="panel">
          <h2>Rig settings</h2>
          <h3>
            <Guitar />
            LP5
          </h3>
          <Row name="Pickup" value={patch.pickup} />
          <Row name="Volume" value={patch.volume} />
          <Row name="Tone" value={patch.tone} />
          <hr />
          <h3>
            <Speaker />
            Laney LV300
          </h3>
          <Row name="Input" value="Front" />
          <Row name="Channel" value="Clean" />
          <Row name="Bass / Mid / Treble" value="5 / 5 / 5" />
          <Row name="Reverb" value="Off" />
        </aside>
      </div>
      <p className="tip">{patch.note}</p>
    </>
  );
}
function Row({ name, value }: { name: string; value: string | number }) {
  return (
    <div className="row">
      <span>{name}</span>
      <b>{value}</b>
    </div>
  );
}
function App() {
  const [session, set] = useStored<Session>("current", initial);
  const [saved, save] = useStored<Session[]>("saved", []);
  const [config, configure] = useStored<Settings>("ai", {
    provider: "Codex",
    model: "",
    effort: "medium",
  });
  const [modal, toggle] = useState(false);
  const nav = useNavigate();
  const generate = useMutation({
    mutationFn: (track: Song) => api<Patch[]>("generate", { track, config }),
  });
  function request(t: Song) {
    generate.mutate(t, {
      onSuccess: (patches, track) => set({ track, patches, index: 0, id: crypto.randomUUID() }),
    });
  }
  const { track, patches, index, id } = session;
  const match = (s: Session) => s.id === id && s.index === index;
  const exists = saved.some(match);
  const [remove, confirm] = useState<Session>();
  function home() {
    void nav({ to: "/" });
  }
  return (
    <>
      <header>
        <div className="wrap flex items-center">
          <Link className="logo" to="/">
            <AudioLines strokeWidth={2.6} />
            Tonebank
          </Link>
          <Link className="library" to="/saved">
            <Bookmark size={18} />
            Saved<span>{saved.length}</span>
          </Link>
          <button className="gear" aria-label="AI settings" onClick={() => toggle(true)}>
            <Settings2 size={21} />
          </button>
        </div>
      </header>
      <main className="wrap">
        <div className="flex gap-3 items-center">
          <Finder
            choose={(t) => {
              home();
              request(t);
            }}
          />
          <button className="provider" onClick={() => toggle(true)}>
            <i />
            {config.provider}
            <ChevronDown size={16} />
          </button>
        </div>

        <Page
          library={
            <>
              <button className="flex gap-2 items-center mb-5" onClick={home}>
                <ArrowLeft size={17} />
                Back
              </button>
              <h1>Saved patches</h1>
              {saved.length === 0 && <p className="mt-5">No saved patches yet.</p>}
              {saved.map((s) => (
                <div className="entry" key={s.id + s.index}>
                  <button
                    className="flex gap-4 items-center text-left flex-1"
                    onClick={() => {
                      set(s);
                      generate.reset();
                      home();
                    }}
                  >
                    <Cover song={s.track} />
                    <span>
                      <strong>
                        {s.track.title} · {s.patches[s.index].name}
                      </strong>
                      <small className="block">{s.track.artist}</small>
                    </span>
                  </button>
                  <button aria-label="Delete" onClick={() => confirm(s)}>
                    <Trash2 size={19} />
                  </button>
                </div>
              ))}
            </>
          }
        >
          {generate.isPending || generate.isError ? (
            <section className="panel flex flex-wrap items-center gap-5">
              <Cover song={generate.variables} />
              <div className="flex-1">
                <h2>{generate.variables.title}</h2>
                <p>{generate.error?.message || "Generating patches…"}</p>
              </div>
              {generate.isPending ? (
                <LoaderCircle className="animate-spin" />
              ) : (
                <button onClick={() => request(generate.variables)}>Retry</button>
              )}
              <button aria-label="Dismiss" onClick={() => generate.reset()}>
                <X />
              </button>
            </section>
          ) : (
            <>
              <div className="record">
                <Cover song={track} />
                <div className="flex-1 min-w-0">
                  <small className="artist">{track.artist}</small>
                  <h1>{track.title}</h1>
                  <p>
                    {track.kind === "Album" ? "Album" : track.album}
                    {track.year && "  ·  " + track.year}
                  </p>
                </div>
                <div className="flex gap-3">
                  <Button
                    className="secondary"
                    title="Regenerate patches"
                    aria-label="Regenerate patches"
                    onClick={() => request(track)}
                  >
                    <RefreshCw size={17} />
                  </Button>
                  <Button
                    className="primary"
                    onClick={() => (exists ? confirm(session) : save([session, ...saved]))}
                  >
                    {exists ? <Check size={17} /> : <Bookmark size={17} />}
                    {exists ? "Saved" : "Save patch"}
                  </Button>
                </div>
              </div>
              <div className="tabs">
                {patches.map((p, i) => (
                  <button
                    key={i}
                    aria-pressed={i === index}
                    onClick={() => set({ ...session, index: i })}
                  >
                    <span>0{i + 1}</span>
                    {p.name}
                  </button>
                ))}
              </div>
              <Board patch={patches[index]} key={id + index} />
            </>
          )}
        </Page>
      </main>
      {modal && (
        <Modal title="AI settings" close={() => toggle(false)}>
          <Config
            config={config}
            save={(c) => {
              configure(c);
              toggle(false);
            }}
          />
        </Modal>
      )}
      {remove && (
        <Modal title="Remove saved patch?" close={() => confirm(undefined)}>
          <p>
            {remove.track.title} · {remove.patches[remove.index].name}
          </p>
          <Button
            className="primary mt-6"
            onClick={() => {
              save(saved.filter((s) => s.id !== remove.id || s.index !== remove.index));
              confirm(undefined);
            }}
          >
            Remove
          </Button>
        </Modal>
      )}
    </>
  );
}

function Page({ library, children }: { library: ReactNode; children: ReactNode }) {
  return useLocation().pathname === "/saved" ? library : children;
}
const root = createRootRoute({ component: App });
const router = createRouter({
  routeTree: root.addChildren(
    ["/", "/saved"].map((path) =>
      createRoute({ getParentRoute: () => root, path, component: () => null }),
    ),
  ),
});
const client = new QueryClient();
createRoot(document.getElementById("root")!).render(
  <QueryClientProvider client={client}>
    <RouterProvider router={router} />
  </QueryClientProvider>,
);
