export function SignalMeter({ compact = false }: { compact?: boolean }) {
  return (
    <div
      aria-hidden
      className={
        "flex items-center gap-0.5 " +
        (compact ? "h-5 w-14 text-rust" : "h-10 w-full max-w-md text-flame")
      }
    >
      {Array.from({ length: compact ? 12 : 56 }, (_, i) => (
        <i
          key={i}
          className="flex-1 rounded-xs bg-current motion-safe:animate-[signal_1s_ease-in-out_infinite_alternate]"
          style={{
            height: 63 + Math.sin(i * 2.37) * 19 + Math.cos(i * 0.33) * 15 + "%",
            animationDelay: -i * 0.17 + "s",
            animationDuration: 450 + (i % 7) * 65 + "ms",
          }}
        />
      ))}
    </div>
  );
}
