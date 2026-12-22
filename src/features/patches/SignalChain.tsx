import { Pedal } from "./Pedal";
import { useState, type CSSProperties } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { Patch } from "../../shared/rig";
import { effect } from "./effects";
import { Controls, controlLayout } from "./Controls";

export function SignalChain({
  patch,
  original,
  onChange,
}: {
  patch: Patch;
  original?: Patch;
  onChange: (next: Patch) => void;
}) {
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
    <section className="hardware min-w-0 p-4 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-display text-2xl leading-none tracking-wide font-extrabold uppercase">
          Signal chain
        </h2>
        <div
          aria-hidden
          className="h-2 flex-1 bg-[radial-gradient(circle,#10100f_1px,transparent_1.5px)] bg-size-[5px_4px]"
        />
        <span className="lettering text-muted">Valeton GP-150</span>
      </div>
      <div className="mt-3 mb-2 flex snap-x items-stretch gap-4 overflow-x-auto px-2 pt-3 pb-4 sm:gap-6">
        {patch.blocks.map((b) => (
          <Pedal key={b.slot} block={b} selected={block === b} onSelect={() => select(b)} />
        ))}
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
            className="col-start-1 row-start-1 min-w-0 rounded-sm bg-[#191916] bg-grain p-4 shadow-[inset_0_2px_5px_#000a,0_1px_#ffffff26] sm:p-5"
          >
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="border-l-[3px] border-effect pl-3 font-brand text-lg font-normal wrap-anywhere tracking-[-.04em]">
                {block.model}
              </h2>
              <span className="lettering text-effect">{current.name}</span>
              <span className="ml-auto whitespace-nowrap font-mono text-xs text-muted">
                {active + 1} / {patch.blocks.length}
              </span>
            </div>
            <Controls
              block={block}
              original={original?.blocks[active] ?? block}
              onChange={(next) =>
                onChange({
                  ...patch,
                  blocks: patch.blocks.map((b, i) => (i === active ? next : b)),
                })
              }
            />
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
