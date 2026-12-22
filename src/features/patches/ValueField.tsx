import { useState } from "react";
import { clamp, type Scale } from "./parameters";

type Props<T extends number | string> = {
  label: string;
  value: T;
  display?: string;
  scale?: Scale;
  onChange: (value: T) => void;
};
export function ValueField<T extends string | number>({
  label,
  value,
  scale,
  display,
  onChange,
}: Props<T>) {
  const [editing, setEditing] = useState(false);
  const style = "rounded border-b border-dotted px-1.5 text-center font-mono tabular-nums";
  if (!editing)
    return (
      <button
        type="button"
        aria-label={"Edit " + label}
        title={"Click to edit " + label}
        className={style + " border-current/40 hover:border-current hover:bg-current/10"}
        onClick={() => setEditing(true)}
      >
        {display ?? value}
      </button>
    );
  return (
    <input
      aria-label={label}
      className={
        style +
        " w-[8ch] border-current bg-current/10 outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
      }
      type={scale ? "number" : "text"}
      min={scale?.min}
      max={scale?.max}
      step={scale?.step}
      maxLength={32}
      defaultValue={value}
      autoFocus
      onFocus={(e) => e.target.select()}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.currentTarget.value = String(value);
          e.currentTarget.blur();
        }
        if (e.key === "Enter") e.currentTarget.blur();
      }}
      onBlur={(e) => {
        setEditing(false);
        const text = e.target.value.trim();
        if (!text || text === String(value)) return;
        const next = scale ? clamp(Number(text), scale) : text;
        if (typeof next === "number" && !Number.isFinite(next)) return;
        if (next !== value) onChange(next as T);
      }}
    />
  );
}
