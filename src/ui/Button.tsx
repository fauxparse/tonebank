import { Button as AnimatedButton, type ButtonProps } from "./animate/Button";
import { clsx } from "clsx";
export function Button({
  variant = "primary",
  className,
  ...props
}: ButtonProps & { variant?: "primary" | "secondary" | "ghost" }) {
  return (
    <AnimatedButton
      hoverScale={1.025}
      className={clsx(
        "inline-flex shrink-0 items-center justify-center gap-2 rounded-xl font-semibold text-sm transition-colors",
        {
          primary:
            "h-11 bg-mint px-5 text-[#0a2920] hover:bg-[#a2ffda] shadow-[0_2px_18px_#60efb418]",
          secondary: "h-11 border border-white/15 bg-white/6 px-3 hover:bg-white/12",
          ghost: "size-10 text-muted hover:text-white hover:bg-white/8",
        }[variant],
        className,
      )}
      {...props}
    />
  );
}
