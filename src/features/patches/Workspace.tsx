import { SimilarPatches } from "../library/SimilarPatches";
import { LevelMeter } from "./LevelMeter";
import { motion } from "motion/react";
import { useTonebank } from "../../app/useTonebank";
import { Recording } from "./Recording";
import { SignalChain } from "./SignalChain";
import { RigSettings } from "./RigSettings";
import { Icon } from "../../ui/Icon";
import { Button } from "../../ui/Button";
import { Cover } from "../../ui/Cover";
export function Workspace() {
  const { session, setSession, generate, request, savedIndices, isSaved, toggleSave } =
    useTonebank();
  const { patches, index, id } = session;
  const patch = patches[index];
  if (generate.isPending || generate.isError)
    return (
      <section className="flex flex-wrap items-center gap-4 hardware p-6">
        <Cover song={generate.variables} />
        <div className="min-w-0 flex-1 wrap-anywhere" role="status">
          <h2>{generate.variables.title}</h2>
          <p className="text-sm text-muted">{generate.error?.message || "Generating patches…"}</p>
        </div>
        {generate.isPending ? (
          <LevelMeter />
        ) : (
          <Button onClick={() => request(generate.variables)}>Retry</Button>
        )}
        <Button variant="ghost" aria-label="Dismiss" onClick={() => generate.reset()}>
          <Icon name="close" />
        </Button>
      </section>
    );
  return (
    <>
      <Recording />
      <div className="mt-6 mb-5 flex flex-wrap items-center justify-between gap-x-4 border-y border-ink/20">
        <nav
          aria-label="Patches"
          className="flex w-full min-w-0 gap-5 overflow-x-auto sm:flex-1 sm:gap-8"
        >
          {patches.map((p, i) => (
            <button
              key={i}
              aria-label={`0${i + 1} ${p.name}${savedIndices.has(i) ? ", saved" : ""}`}
              aria-pressed={index === i}
              onClick={() => setSession({ ...session, index: i })}
              className="relative flex items-center gap-2.5 group px-0.5 py-4 text-sm font-bold whitespace-nowrap text-pencil transition-colors hover:text-rust aria-pressed:text-ink"
            >
              <span className="rounded-xs px-1.5 py-0.5 font-mono text-xs transition-colors bg-ink/8 group-aria-pressed:bg-flame group-aria-pressed:text-ink">
                0{i + 1}
              </span>
              {p.name}
              {savedIndices.has(i) && <Icon name="bookmark" size={14} className="text-rust" />}
              {index === i && (
                <motion.span
                  layoutId="patch"
                  className="absolute inset-x-0 bottom-0 h-0.75 bg-flame"
                />
              )}
            </button>
          ))}
        </nav>
        <button
          onClick={toggleSave}
          aria-pressed={isSaved}
          title={isSaved ? "Remove " + patch.name + " from saved patches" : "Save " + patch.name}
          className="ml-auto flex items-center gap-2 py-3 text-sm font-bold text-rust hover:text-ink"
        >
          <Icon name={isSaved ? "check" : "bookmark"} size={17} />
          {isSaved ? "Patch saved" : "Save this patch"}
        </button>
      </div>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_284px]">
        <SignalChain key={id} patch={patch} />
        <RigSettings patch={patch} />
      </div>
      <p className="mt-6 flex items-start gap-3 text-[15px] leading-relaxed text-pencil">
        <Icon className="shrink-0 text-rust" name="music" />
        {patch.note}
      </p>
      <SimilarPatches />
    </>
  );
}
