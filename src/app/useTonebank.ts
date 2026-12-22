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
  const isSaved = saved.some((s) => s.id === session.id && s.index === session.index);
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
    remove,
  };
}
export const TonebankContext = createContext<ReturnType<typeof useTonebankState> | null>(null);
export function useTonebank() {
  const state = useContext(TonebankContext);
  if (!state) throw Error("Missing TonebankContext");
  return state;
}
