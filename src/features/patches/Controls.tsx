import { useIsPresent } from "motion/react";
import { labels, type Block } from "../../shared/rig";
import { NumericControl, Dial, Fader } from "./NumericControl";
import { ValueField } from "./ValueField";
import { parameter } from "./parameters";
export function controlLayout(block: Block) {
  return JSON.stringify(
    labels(block).map((label, i) => [
      parameter(block.model, label, i).label,
      typeof block.values[i],
    ]),
  );
}

export function Controls({
  block,
  original,
  onChange,
}: {
  block: Block;
  original: Block;
  onChange?: (block: Block) => void;
}) {
  const present = useIsPresent();
  return (
    <div inert={!present} className="mt-5 flex flex-wrap justify-evenly gap-x-1 gap-y-5">
      {labels(block).map((key, i) => {
        const value = block.values[i];
        const { label, band, scale } = parameter(block.model, key, i);
        if (!onChange) {
          const Visual = band ? Fader : Dial;
          const ratio =
            typeof value === "number" ? (value - scale.min) / (scale.max - scale.min) : 0;
          return (
            <div key={i} className="grid min-w-17 content-start justify-items-center gap-1">
              {typeof value === "number" ? (
                <Visual ratio={Math.min(1, Math.max(0, ratio))} dragging={false} />
              ) : (
                <span className="grid h-19 place-items-center sm:h-23">
                  <span className="rounded bg-black/40 px-3 py-1 text-effect">{value}</span>
                </span>
              )}
              <span className="text-[13px] font-semibold text-paper">{label}</span>
              {typeof value === "number" && (
                <span className="font-mono text-[15px] text-effect">
                  {band && value > 0 ? "+" : ""}
                  {value}
                  {scale.unit}
                </span>
              )}
            </div>
          );
        }
        const change = (next: string | number) =>
          onChange({ ...block, values: block.values.map((v, j) => (i === j ? next : v)) });
        return (
          <div key={i} className="grid min-w-17 content-start justify-items-center gap-1">
            {typeof value === "number" ? (
              <NumericControl
                label={label}
                scale={scale}
                fader={!!band}
                value={value}
                initial={Number(original.values[i])}
                change={change}
              />
            ) : (
              <>
                {value === "On" || value === "Off" ? (
                  <button
                    type="button"
                    role="switch"
                    aria-label={label}
                    aria-checked={value === "On"}
                    onClick={() => change(value === "On" ? "Off" : "On")}
                    className="group grid h-19 w-15 place-items-center rounded focus-visible:outline-effect sm:h-23"
                  >
                    <span className="flex w-12 rounded-full bg-black/50 p-1 ring-1 ring-white/20 group-hover:ring-effect">
                      <i className="size-5 rounded-full bg-muted faceplate shadow-[inset_0_1px_#fff9,0_2px_3px_#000a] transition group-aria-checked:translate-x-5 group-aria-checked:bg-effect" />
                    </span>
                  </button>
                ) : (
                  <span aria-hidden className="grid h-19 place-items-center sm:h-23">
                    <span className="lettering text-muted">Mode</span>
                  </span>
                )}
                <span className="text-[13px] font-semibold text-paper">{label}</span>
                {value === "On" || value === "Off" ? (
                  <button
                    tabIndex={-1}
                    className="font-mono text-effect"
                    onClick={() => change(value === "On" ? "Off" : "On")}
                  >
                    {value}
                  </button>
                ) : (
                  <div className="text-effect">
                    <ValueField label={label} value={value} onChange={change} />
                  </div>
                )}
              </>
            )}
          </div>
        );
      })}
    </div>
  );
}
