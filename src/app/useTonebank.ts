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
  const generate = useMutation({
    mutationFn: (track: Song) => api<Patch[]>("generate", { track, config }),
  });
  function request(track: Song) {
    void navigate({ to: "/" });
    generate.mutate(track, {
      onSuccess: (patches) => setSession({ track, patches, index: 0, id: crypto.randomUUID() }),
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
  function rename(target: Session, name: string) {
    if (!name.trim()) return;
    // Sibling tabs share a recording snapshot, including when recalled from storage.
    function update(entry: Session) {
      if (entry.id !== target.id) return entry;
      return {
        ...entry,
        patches: entry.patches.map((patch, i) =>
          i === target.index ? { ...patch, name: name.trim() } : patch,
        ),
      };
    }
    setSaved(saved.map(update));
    if (session.id === target.id) setSession(update(session));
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
