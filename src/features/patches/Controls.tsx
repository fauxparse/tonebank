import { motion } from "motion/react";
import { labels, type Block } from "../../shared/rig";
import { bands } from "./bands";

const sweep = { duration: 0.36, ease: "easeInOut" } as const;

export function controlLayout(block: Block) {
  return JSON.stringify(
    labels(block).map((label, i) => [bands[block.model]?.[i] ?? label, typeof block.values[i]]),
  );
}

function Dial({ ratio }: { ratio: number }) {
  const angle = 280 * ratio;
  return (
    <div className="relative grid size-19 place-items-center sm:size-23" aria-hidden>
      <svg viewBox="0 0 100 100" className="absolute size-full stroke-paper/60">
        {Array.from({ length: 21 }, (_, i) => (
          <path
            key={i}
            d={i % 5 === 0 ? "M50 0v5" : "M50 2v3"}
            transform={`rotate(${i * 14 - 140} 50 50)`}
            strokeWidth={i % 5 === 0 ? 2 : 1}
          />
        ))}
      </svg>
      <svg
        viewBox="0 0 90 90"
        className="absolute size-[88%] rotate-[130deg] fill-none stroke-[2.5]"
      >
        <circle
          cx="45"
          cy="45"
          r="42"
          pathLength="360"
          strokeDasharray="280 360"
          className="stroke-white/15"
        />
        <motion.circle
          cx="45"
          cy="45"
          r="42"
          initial={false}
          transition={sweep}
          animate={{ pathLength: angle / 360 }}
          strokeLinecap="round"
          className="stroke-effect"
        />
      </svg>
      <div className="grid size-[69%] place-items-center rounded-full bg-[repeating-conic-gradient(#141410_0deg_4deg,#393934_4deg_8deg)] shadow-[0_5px_7px_#000c,0_0_0_2px_#10100f,inset_0_1px_#fff4]">
        <motion.div
          initial={false}
          transition={sweep}
          animate={{ rotate: angle - 140 }}
          className="flex size-[82%] justify-center rounded-full bg-linear-to-b from-[#55554d] to-[#292924] shadow-[0_1px_3px_#000b,inset_0_1px_#fff3]"
        >
          <i className="-mt-1 h-[36%] w-[3px] rounded-xs bg-paper" />
        </motion.div>
      </div>
    </div>
  );
}
function Fader({ ratio }: { ratio: number }) {
  return (
    <div aria-hidden className="relative my-1 h-17 w-1.5 rounded bg-black/60 sm:h-21">
      <div className="absolute inset-x-0 top-1/2 -mx-3 h-px bg-white/20" />
      <motion.div
        initial={false}
        transition={sweep}
        className="absolute inset-x-0 bottom-0 rounded bg-effect"
        animate={{ height: ratio * 100 + "%" }}
      />
      <motion.div
        initial={false}
        transition={sweep}
        className="absolute left-1/2 h-3 w-7 -translate-x-1/2 translate-y-1/2 rounded-sm border-y border-white/25 bg-zinc-500 shadow-md"
        animate={{ bottom: ratio * 100 + "%" }}
      />
    </div>
  );
}
export function Controls({ block }: { block: Block }) {
  return (
    <div className="mt-5 flex flex-wrap justify-evenly gap-x-1 gap-y-5">
      {labels(block).map((label, i) => {
        const value = block.values[i],
          band = bands[block.model]?.[i];
        const unit = band
          ? " dB"
          : label.endsWith("Rate")
            ? " Hz"
            : /^(Pre Delay|Time( [AB])?)$/.test(label)
              ? " ms"
              : "";
        const max =
          unit === " Hz" ? 10 : unit === " ms" ? (label === "Pre Delay" ? 200 : 2000) : 100;
        const ratio = Math.min(
          1,
          Math.max(0, band ? (Number(value) + 12) / 24 : Number(value) / max),
        );
        return (
          <div key={i} className="grid min-w-17 content-start justify-items-center gap-1">
            {typeof value === "number" ? (
              band ? (
                <Fader ratio={ratio} />
              ) : (
                <Dial ratio={ratio} />
              )
            ) : (
              <div className="grid h-19 place-items-center sm:h-23">
                <div className="flex w-12 rounded-full bg-black/50 p-1">
                  <i
                    className={
                      value === "On"
                        ? "ml-auto size-5 rounded-full bg-effect"
                        : "size-5 rounded-full bg-zinc-400"
                    }
                  />
                </div>
              </div>
            )}
            <span className="text-[13px] font-semibold text-paper">{band || label}</span>
            <code className="font-mono text-[15px] text-effect">
              {band && Number(value) > 0 ? "+" : ""}
              {value}
              {unit}
            </code>
          </div>
        );
      })}
    </div>
  );
}
