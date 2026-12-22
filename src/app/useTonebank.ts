import { useAlbum, sameAlbum } from "../features/album/useAlbum";
import { createContext, useContext, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { api } from "./api";
import { useStored } from "./storage";
import { initial, type Session } from "../features/patches/session";
import type { Settings, Song, Patch } from "../shared/rig";

export function useTonebankState() {
  const [session, setSession] = useStored("current", initial);
  const [saved, setSaved] = useStored<Session[]>("saved", []);
  const [config, configure] = useStored<Settings>("ai", {
    provider: "GLM",
    model: "",
    effort: "enabled",
  });
  const [removing, confirmRemoval] = useState<Session>();
  const navigate = useNavigate();
  const batch = useAlbum();
  function choose(track: Song) {
    if (track.kind === "Song") return request(track);
    void navigate({ to: "/album" });
    const previous = batch.album?.record;
    const overview =
      session.track.kind === "Album" && sameAlbum(session.track, track) ? session : undefined;
    if (sameAlbum(previous, track)) {
      if (overview) batch.cacheOverview(overview);
      return;
    }
    batch.select(track, overview);
  }
  function saveAlbum() {
    const completed = batch.album?.tracks.flatMap((t) => (t.result ? [t.result] : [])) ?? [];
    const ids = new Set(completed.map((s) => s.id));
    setSaved([
      ...completed.flatMap((s) => s.patches.map((_, index) => ({ ...s, index }))),
      ...saved.filter((s) => !ids.has(s.id)),
    ]);
  }
  const generate = useMutation({
    mutationFn: (track: Song) => api<Patch[]>("generate", { track, config }),
  });
  function request(track: Song) {
    void navigate({ to: "/" });
    generate.mutate(track, {
      onSuccess: (patches) => {
        const result = { track, patches, index: 0, id: crypto.randomUUID() };
        setSession(result);
        if (track.kind === "Album") batch.cacheOverview(result);
      },
    });
  }
  function recall(entry: Session) {
    generate.reset();
    setSession(entry);
    void navigate({ to: "/" });
  }
  const savedIndices = new Set(saved.filter((s) => s.id === session.id).map((s) => s.index));
  const isSaved = savedIndices.has(session.index);
  function saveAll() {
    // Keep the song together in tab order, even if some tabs were saved earlier.
    const recording = session.patches.map((_, index) => ({ ...session, index }));
    setSaved([...recording, ...saved.filter((s) => s.id !== session.id)]);
  }
  // A recording appears in the workspace, album, and every saved sibling tab.
  function updateRecording(id: string, change: (entry: Session) => Session) {
    const update = (entry: Session) => (entry.id === id ? change(entry) : entry);
    if (saved.some((entry) => entry.id === id)) setSaved(saved.map(update));
    batch.updateSessions(update);
    if (session.id === id) setSession(change(session));
  }
  function rename(target: Session, name: string) {
    if (!name.trim()) return;
    updateRecording(target.id, (entry) => ({
      ...entry,
      patches: entry.patches.map((patch, i) =>
        i === target.index ? { ...patch, name: name.trim() } : patch,
      ),
    }));
  }
  const original = session.originals?.[session.index];
  function editPatch(next: Patch) {
    const { index, patches } = session;
    const baseline = original ?? patches[index];
    const originals = { ...session.originals };
    if (JSON.stringify({ ...baseline, name: next.name }) === JSON.stringify(next))
      delete originals[index];
    else originals[index] = baseline;
    updateRecording(session.id, (entry) => ({
      ...entry,
      originals,
      patches: entry.patches.map((p, i) => (i === index ? next : p)),
    }));
  }
  function resetPatch() {
    if (original) editPatch({ ...original, name: session.patches[session.index].name });
  }
  function toggleSave() {
    if (isSaved) confirmRemoval(session);
    else setSaved([session, ...saved]);
  }
  function remove() {
    if (removing) setSaved(saved.filter((s) => s.id !== removing.id || s.index !== removing.index));
    confirmRemoval(undefined);
  }
  return {
    batch,
    choose,
    saveAlbum,
    session,
    setSession,
    saved,
    config,
    configure,
    removing,
    confirmRemoval,
    generate,
    request,
    recall,
    isSaved,
    editPatch,
    original,
    resetPatch,
    toggleSave,
    savedIndices,
    saveAll,
    rename,
    remove,
  };
}
export const TonebankContext = createContext<ReturnType<typeof useTonebankState> | null>(null);
export function useTonebank() {
  const state = useContext(TonebankContext);
  if (!state) throw Error("Missing TonebankContext");
  return state;
}
