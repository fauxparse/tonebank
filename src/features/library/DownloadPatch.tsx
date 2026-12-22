import { Button } from "../../ui/Button";
import { Icon } from "../../ui/Icon";
import type { Session } from "../patches/session";
import { downloadPatch } from "./publication";

export function DownloadPatch({ session, inline = false }: { session: Session; inline?: boolean }) {
  return (
    <Button
      variant="ghost"
      className={inline ? "text-rust! hover:bg-ink/5! hover:text-ink!" : undefined}
      title="Download patch JSON for GitHub Pages"
      aria-label={"Download " + session.patches[session.index].name}
      onClick={() => downloadPatch(session)}
    >
      <Icon name="download" size={inline ? 18 : 20} />
    </Button>
  );
}
