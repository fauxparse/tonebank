import { useState, type CSSProperties } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { Patch } from "../../shared/rig";
import { effect } from "./effects";
import { Controls, controlLayout } from "./Controls";

export function SignalChain({ patch }: { patch: Patch }) {
  const [selected, select] = useState(
    () => patch.blocks.find((b) => b.slot === "DST") ?? patch.blocks[0],
  );
  const block =
    patch.blocks.find((b) => b.slot === selected.slot && b.model === selected.model) ??
    patch.blocks.find((b) => b.model === selected.model) ??
    patch.blocks.find((b) => b.slot === selected.slot) ??
    patch.blocks.find((b) => b.slot === "DST") ??
    patch.blocks[0];
  if (selected !== block) select(block);
  const active = patch.blocks.indexOf(block);
  const current = effect(block.slot);
  return (
    <section className="min-w-0 rounded-2xl border border-line bg-panel p-4 sm:p-6">
      <div className="flex items-center justify-between">
        <h2>Signal chain</h2>
        <span className="font-mono text-[11px] tracking-widest text-muted">VALETON GP-150</span>
      </div>
      <div className="my-4 flex snap-x gap-3 overflow-x-auto py-1 sm:gap-5">
        {patch.blocks.map((b, i) => {
          const { color, path } = effect(b.slot);
          return (
            <button
              key={b.slot}
              style={{ "--accent": color } as CSSProperties}
              aria-pressed={i === active}
              onClick={() => select(b)}
              className="relative grid h-29 min-w-25 flex-1 snap-start content-between justify-items-center rounded-xl border border-white/12 bg-linear-to-b from-white/8 to-white/3 px-1 py-3 text-effect shadow-sm transition-colors not-first:before:absolute not-first:before:top-1/2 not-first:before:right-full not-first:before:h-1 not-first:before:w-3 not-first:before:bg-zinc-600 hover:border-effect/55 aria-pressed:border-effect aria-pressed:from-effect/20 aria-pressed:to-effect/6 sm:not-first:before:w-5"
            >
              <span className="flex items-center gap-2 font-mono text-[11px] tracking-widest">
                <i className="size-1.5 rounded-full bg-current shadow-[0_0_9px_currentColor]" />
                {b.slot}
              </span>
              <svg
                width="52"
                height="28"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden
              >
                <path d={path} />
              </svg>
              <strong className="text-[13px] font-semibold text-white">{b.model}</strong>
            </button>
          );
        })}
      </div>
      <div className="grid">
        <AnimatePresence initial={false}>
          <motion.div
            key={controlLayout(block)}
            initial={{ opacity: 0, y: 6 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: "easeInOut" }}
            animate={{ opacity: 1, y: 0 }}
            style={{ "--accent": current.color } as CSSProperties}
            className="col-start-1 row-start-1 min-w-0 rounded-xl border border-white/10 bg-linear-to-br from-effect/6 via-white/4 to-white/2 p-3 sm:p-5"
          >
            <div className="flex items-center gap-3">
              <h2>{block.model}</h2>
              <span className="rounded-md bg-effect/10 px-2 py-1 text-xs font-medium text-effect">
                {current.name}
              </span>
              <span className="ml-auto font-mono text-xs text-muted">
                {active + 1} / {patch.blocks.length}
              </span>
            </div>
            <Controls block={block} />
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
