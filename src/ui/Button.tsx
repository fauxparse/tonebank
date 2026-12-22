import { Button as AnimatedButton, type ButtonProps } from "./animate/Button";
import { clsx } from "clsx";
export function Button({
  variant = "primary",
  className,
  ...props
}: ButtonProps & { variant?: "primary" | "secondary" | "ghost" }) {
  return (
    <AnimatedButton
      hoverScale={1}
      tapScale={variant === "ghost" ? 0.94 : 1}
      className={clsx(
        "inline-flex shrink-0 items-center justify-center gap-2 rounded font-bold text-sm disabled:opacity-65",
        {
          primary: "keycap bg-flame px-5 [--edge:#ad3c13] enabled:hover:bg-[#ff804d]",
          secondary:
            "keycap border border-ink/25 bg-stock px-3 [--edge:#bba98c] enabled:hover:bg-white",
          ghost: "size-10 opacity-75 hover:opacity-100 hover:bg-current/8",
        }[variant],
        className,
      )}
      {...props}
    />
  );
}
