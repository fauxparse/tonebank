import { useRef } from "react";
import { Select } from "../../ui/Select";
import { Field, Input } from "../../ui/Fields";
import type { Song } from "../../shared/rig";
import { Button } from "../../ui/Button";
import { Modal } from "../../ui/Modal";
export function ManualEntry({
  q,
  select,
  close,
}: {
  q: string;
  select: (s: Song) => void;
  close: () => void;
}) {
  const form = useRef<HTMLFormElement>(null);
  return (
    <Modal title="Enter recording" close={close}>
      <form
        ref={form}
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
        <Select
          label="Type"
          name="kind"
          options={["Song", "Album"]}
          defaultValue="Song"
          container={form}
        />
        <Field>
          Title
          <Input required name="title" defaultValue={q} />
        </Field>
        <Field>
          Artist
          <Input required name="artist" />
        </Field>
        <Button className="w-full">Generate patches</Button>
      </form>
    </Modal>
  );
}
