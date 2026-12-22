import { downloadPatch } from "./publication";
import { useState } from "react";
import type { Session } from "../patches/session";
import { Modal } from "../../ui/Modal";
import { Field, Input } from "../../ui/Fields";
import { Link } from "@tanstack/react-router";
import { useTonebank } from "../../app/useTonebank";
import { Button } from "../../ui/Button";
import { Icon } from "../../ui/Icon";
import { Cover } from "../../ui/Cover";
export function Library() {
  const { search, saved, recall, confirmRemoval, rename } = useTonebank();
  const [editing, edit] = useState<Session>();
  return (
    <>
      <Link
        to="/"
        search={{ ...search, track: undefined }}
        className="inline-flex items-center gap-2 text-sm text-pencil hover:text-rust"
      >
        <Icon name="back" size={17} />
        Back
      </Link>
      <h1 className="my-5 font-display uppercase text-5xl font-extrabold">Saved patches</h1>
      {saved.length === 0 && <p className="text-pencil">No saved patches yet.</p>}
      <div className="grid gap-3 sm:grid-cols-2">
        {saved.map((s) => (
          <article
            className="flex items-center gap-2 hardware p-3 motion-safe:transition-transform motion-safe:hover:-translate-y-0.5"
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
            <Button
              variant="ghost"
              title="Export JSON for GitHub Pages"
              aria-label={"Export " + s.patches[s.index].name}
              onClick={() => downloadPatch(s)}
            >
              <Icon name="download" />
            </Button>
            <Button
              variant="ghost"
              title="Rename patch"
              aria-label={"Rename " + s.patches[s.index].name}
              onClick={() => edit(s)}
            >
              <Icon name="edit" />
            </Button>
            <Button aria-label="Delete" variant="ghost" onClick={() => confirmRemoval(s)}>
              <Icon name="delete" />
            </Button>
          </article>
        ))}
      </div>
      {editing && (
        <Modal title="Rename patch" close={() => edit(undefined)}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              rename(editing, String(new FormData(e.currentTarget).get("name")));
              edit(undefined);
            }}
          >
            <Field>
              Patch name
              <Input
                name="name"
                defaultValue={editing.patches[editing.index].name}
                required
                pattern=".*\S.*"
                maxLength={80}
                onFocus={(e) => e.target.select()}
                autoFocus
              />
            </Field>
            <Button className="w-full">Rename</Button>
          </form>
        </Modal>
      )}
    </>
  );
}
