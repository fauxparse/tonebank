import { Link } from "@tanstack/react-router";
import { useTonebank } from "../../app/useTonebank";
import { Button } from "../../ui/Button";
import { Icon } from "../../ui/Icon";
import { Cover } from "../../ui/Cover";
export function Library() {
  const { saved, recall, confirmRemoval } = useTonebank();
  return (
    <>
      <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted hover:text-white">
        <Icon name="back" size={17} />
        Back
      </Link>
      <h1 className="my-5 text-3xl font-bold tracking-tight">Saved patches</h1>
      {saved.length === 0 && <p className="text-muted">No saved patches yet.</p>}
      <div className="grid gap-3 sm:grid-cols-2">
        {saved.map((s) => (
          <article
            className="flex items-center gap-2 rounded-2xl border border-line bg-panel p-3 hover:border-white/20"
            key={s.id + s.index}
          >
            <button
              onClick={() => recall(s)}
              className="flex min-w-0 flex-1 items-center gap-4 text-left"
            >
              <Cover song={s.track} />
              <span className="min-w-0">
                <strong className="block truncate font-semibold">
                  {s.track.title} · {s.patches[s.index].name}
                </strong>
                <small className="block truncate text-muted">{s.track.artist}</small>
              </span>
            </button>
            <Button aria-label="Delete" variant="ghost" onClick={() => confirmRemoval(s)}>
              <Icon name="delete" />
            </Button>
          </article>
        ))}
      </div>
    </>
  );
}
