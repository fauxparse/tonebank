import { useTonebank } from "../../app/useTonebank";
import { Cover } from "../../ui/Cover";
import { Icon } from "../../ui/Icon";
import { similarPatches, differences } from "./similarity";

export function SimilarPatches() {
  const { session, saved, recall } = useTonebank();
  const current = session.patches[session.index];
  const matches = similarPatches(session, saved);
  if (!saved.length) return null;
  return (
    <section className="mt-7 border-t-2 border-ink pt-4">
      <h2 className="font-display text-2xl leading-none font-extrabold tracking-wide uppercase">
        Similar saved patches
      </h2>
      {!matches.length && (
        <p className="mt-3 text-sm text-pencil">No close matches for {current.name}.</p>
      )}
      {matches.map(({ entry, score }) => {
        const patch = entry.patches[entry.index];
        const changes = differences(current, patch);
        return (
          <details
            key={JSON.stringify([session.id, session.index, entry.id, entry.index])}
            className="group border-b border-ink/20"
          >
            <summary className="flex cursor-pointer list-none items-center gap-3 py-4 hover:text-rust [&::-webkit-details-marker]:hidden">
              <Cover song={entry.track} />
              <div className="min-w-0 flex-1">
                <strong className="block truncate">{patch.name}</strong>
                <small className="block truncate text-pencil">
                  {entry.track.title} · {entry.track.artist}
                </small>
              </div>
              <span className="lettering text-rust">
                {changes.length ? Math.min(99, Math.round(score * 100)) + "% match" : "Exact match"}
              </span>
              <Icon name="down" className="transition-transform group-open:rotate-180" />
            </summary>
            {changes.length > 0 && (
              <table className="w-full table-fixed text-left text-sm wrap-anywhere">
                <thead className="lettering text-pencil">
                  <tr>
                    <th>Setting</th>
                    <th>Current</th>
                    <th>Saved</th>
                  </tr>
                </thead>
                <tbody>
                  {changes.map((row) => (
                    <tr key={row.label} className="border-t border-ink/10 align-top">
                      <td className="py-2 pr-2">{row.label}</td>
                      <td className="py-2 pr-2">{row.current}</td>
                      <td className="py-2">{row.saved}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            <button
              className="my-3 text-sm font-bold text-rust hover:underline"
              onClick={() => recall(entry)}
            >
              Open saved patch →
            </button>
          </details>
        );
      })}
    </section>
  );
}
