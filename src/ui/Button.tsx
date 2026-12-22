import { Button as AnimatedButton, type ButtonProps } from "./animate/Button";
import { clsx } from "clsx";
export function Button({
  variant = "primary",
  className,
  ...props
}: ButtonProps & { variant?: "primary" | "secondary" | "ghost" }) {
  return (
    <AnimatedButton
      hoverScale={1.01}
      tapScale={0.98}
      className={clsx(
        "inline-flex shrink-0 items-center justify-center gap-2 rounded font-bold text-sm transition-[box-shadow,background-color,translate] active:translate-y-0.5 active:shadow-none",
        {
          primary:
            "h-11 bg-flame px-5 text-ink hover:bg-[#ff7142] shadow-[inset_0_1px_#ffffff45,0_3px_0_#ac360f]",
          secondary:
            "h-11 border border-ink/30 bg-paper text-ink px-3 hover:bg-white/70 shadow-[0_2px_0_#b9b3a7]",
          ghost: "size-10 text-muted hover:text-white hover:bg-white/8",
        }[variant],
        className,
      )}
      {...props}
    />
  );
}
