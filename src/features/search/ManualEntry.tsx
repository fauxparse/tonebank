import { Field, Input, Select } from "../../ui/Fields";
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
  return (
    <Modal title="Enter recording" close={close}>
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
        <Field>
          Type
          <Select name="kind">
            <option>Song</option>
            <option>Album</option>
          </Select>
        </Field>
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
