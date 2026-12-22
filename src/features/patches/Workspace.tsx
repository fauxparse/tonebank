import { motion } from "motion/react";
import { useTonebank } from "../../app/useTonebank";
import { Recording } from "./Recording";
import { SignalChain } from "./SignalChain";
import { RigSettings } from "./RigSettings";
import { Icon } from "../../ui/Icon";
import { Button } from "../../ui/Button";
import { Cover } from "../../ui/Cover";
export function Workspace() {
  const { session, setSession, generate, request } = useTonebank();
  const { patches, index, id } = session;
  const patch = patches[index];
  if (generate.isPending || generate.isError)
    return (
      <section className="flex flex-wrap items-center gap-4 rounded-2xl border border-line bg-panel p-6">
        <Cover song={generate.variables} />
        <div className="flex-1">
          <h2>{generate.variables.title}</h2>
          <p className="text-sm text-muted">{generate.error?.message || "Generating patches…"}</p>
        </div>
        {generate.isPending ? (
          <Icon name="loading" className="animate-spin" />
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
      <nav
        aria-label="Patches"
        className="my-5 flex gap-5 overflow-x-auto border-b border-line sm:gap-8"
      >
        {patches.map((p, i) => (
          <button
            key={i}
            aria-pressed={index === i}
            onClick={() => setSession({ ...session, index: i })}
            className="relative flex items-center gap-2.5 px-0.5 pt-2 pb-4 text-sm font-semibold whitespace-nowrap text-muted transition-colors hover:text-white aria-pressed:text-mint"
          >
            <span className="font-mono text-xs opacity-70">0{i + 1}</span>
            {p.name}
            {index === i && (
              <motion.span
                layoutId="patch"
                className="absolute inset-x-0 bottom-0 h-0.5 rounded bg-mint"
              />
            )}
          </button>
        ))}
      </nav>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_284px]">
        <SignalChain key={id + index} patch={patch} />
        <RigSettings patch={patch} />
      </div>
      <p className="mt-5 flex items-start gap-3 text-sm leading-relaxed text-muted">
        <Icon className="shrink-0 text-mint" name="music" />
        {patch.note}
      </p>
    </>
  );
}
