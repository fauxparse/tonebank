import { motion, useReducedMotion } from "motion/react";

// Two stepped LED strips for the generation activity indicator.
export function LevelMeter() {
  const reduced = useReducedMotion();
  return (
    <div className="hidden w-28 gap-1 rounded-sm bg-black/60 p-1.5 sm:grid" aria-hidden>
      {[
        [0.25, 0.8, 0.65, 0.9, 0.4, 0.55, 0.25],
        [0.4, 0.6, 0.5, 1, 0.55, 0.7, 0.4],
      ].map((levels, i) => (
        <div
          key={i}
          className="relative h-1.5 bg-[linear-gradient(to_right,#a5c991_65%,#fbba50_65%_85%,#ff6135_85%)] [mask-image:repeating-linear-gradient(to_right,black_0_6px,transparent_6px_8px)]"
        >
          <motion.div
            className="absolute inset-0 bg-ink/85"
            initial={false}
            animate={{ x: reduced ? "65%" : levels.map((level) => level * 100 + "%") }}
            transition={{ duration: 1.45, repeat: reduced ? 0 : Infinity, ease: "linear" }}
          />
        </div>
      ))}
    </div>
  );
}
