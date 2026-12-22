import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "../../ui/Button";
import { Icon } from "../../ui/Icon";
import { Modal } from "../../ui/Modal";
import type { Session } from "../patches/session";
import { shareLink, type Scope } from "./snapshot";

export function ShareButton({ session }: { session: Session }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="secondary" aria-label="Share" title="Share" onClick={() => setOpen(true)}>
        <Icon name="share" size={18} />
      </Button>
      {open && <ShareDialog session={session} close={() => setOpen(false)} />}
    </>
  );
}

function ShareDialog({ session, close }: { session: Session; close: () => void }) {
  const [scope, setScope] = useState<Scope>("patch");
  const [status, setStatus] = useState<"idle" | "copied" | "manual">("idle");
  const { data: link, isError } = useQuery({
    queryKey: ["share-link", scope, session.track, session.index, session.patches],
    queryFn: () => shareLink(session, scope),
    retry: false,
    gcTime: 0,
  });
  async function copy() {
    if (!link) return;
    try {
      await navigator.clipboard.writeText(link);
      setStatus("copied");
    } catch {
      setStatus("manual");
    }
  }
  return (
    <Modal title="Share" close={close}>
      <p className="truncate text-sm text-muted">
        {session.track.artist} · {session.track.title}
      </p>
      {session.patches.length > 1 && (
        <div className="mt-4 grid grid-cols-2 gap-1 rounded-md bg-black/30 p-1">
          {(["patch", "recording"] as const).map((option) => (
            <button
              key={option}
              aria-pressed={scope === option}
              onClick={() => {
                setScope(option);
                setStatus("idle");
              }}
              className="rounded px-2 py-2 text-sm font-semibold text-muted hover:text-white aria-pressed:bg-line aria-pressed:text-white"
            >
              {option === "patch" ? "Current patch" : "All " + session.patches.length + " patches"}
            </button>
          ))}
        </div>
      )}
      <p className="my-3 line-clamp-2 text-sm">
        {(scope === "patch" ? [session.patches[session.index]] : session.patches)
          .map((p) => p.name)
          .join(" · ")}
      </p>
      {isError ? (
        <p role="alert">Couldn’t create this link. Try a single patch.</p>
      ) : (
        <>
          <input
            readOnly
            aria-label="Share link"
            value={link ?? ""}
            onFocus={(e) => e.target.select()}
            onClick={(e) => e.currentTarget.select()}
            className="h-10 w-full rounded border border-line bg-black/20 px-3 font-mono text-xs text-muted focus:outline-flame"
          />
          {link && ["localhost", "127.0.0.1", "[::1]"].includes(new URL(link).hostname) && (
            <p className="mt-2 text-xs text-muted">
              Local link. The recipient needs Tonebank running at this address.
            </p>
          )}
          <Button className="mt-4 w-full disabled:opacity-50" disabled={!link} onClick={copy}>
            <Icon name={status === "copied" ? "check" : "copy"} size={17} />
            <span aria-live="polite">{status === "copied" ? "Copied" : "Copy link"}</span>
          </Button>
          {status === "manual" && (
            <p role="status" className="mt-3 text-sm">
              Select the link above and copy it manually.
            </p>
          )}
        </>
      )}
    </Modal>
  );
}
