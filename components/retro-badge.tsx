const BAR_DELAYS = [0, 0.15, 0.3, 0.45, 0.6, 0.45, 0.3, 0.15];

export default function RetroBadge() {
  return (
    <div className="flex flex-col items-center gap-1.5 rounded-2xl border border-white/10 bg-gradient-to-b from-white/[0.15] to-white/[0.055] px-4 py-2 shadow-[0_16px_48px_-12px_rgba(0,0,0,0.8),inset_0_1px_0_rgba(255,255,255,0.2)] backdrop-blur-3xl backdrop-saturate-[1.7]">
      <p className="animate-neon-flicker whitespace-nowrap font-mono text-[11px] font-bold tracking-[0.35em] text-accent [text-shadow:0_0_6px_rgba(245,165,36,0.95),0_0_18px_rgba(245,165,36,0.55)]">
        RETRO 80s
      </p>
      <div aria-hidden className="flex h-2 items-end gap-[3px]">
        {BAR_DELAYS.map((d, i) => (
          <span
            key={i}
            className="w-[3px] origin-bottom rounded-t-sm bg-accent"
            style={{
              height: "100%",
              animation: "eq 1.1s ease-in-out infinite",
              animationDelay: `${d}s`,
              boxShadow: "0 0 6px rgba(245,165,36,0.8)",
            }}
          />
        ))}
      </div>
    </div>
  );
}