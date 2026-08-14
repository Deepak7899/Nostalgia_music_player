import Clock from "@/components/clock";
import RetroBadge from "@/components/retro-badge";
import SocialLinks from "@/components/social-links";
import MusicPlayer from "@/components/music-player";

export default function Home() {
  return (
    <main className="relative flex min-h-dvh flex-1 flex-col items-center justify-between overflow-hidden">
      {/* Background scene + mood gradient */}
      <div aria-hidden className="hero-bg fixed inset-0 -z-20 bg-cover bg-center">
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-b from-black/35 via-transparent to-black/80"
        />
      </div>

      {/* Film grain */}
      <div
        aria-hidden
        className="grain fixed inset-0 -z-10 opacity-30 mix-blend-overlay"
      />

      {/* CRT scanlines */}
      <div aria-hidden className="scanlines pointer-events-none fixed inset-0 -z-[5]" />

      {/* Fixed top row: clock / retro badge / socials */}
      <header className="fixed inset-x-0 top-0 z-10 h-0">
        <div className="absolute left-0 top-0 pl-[max(1rem,env(safe-area-inset-left))] pt-[max(1rem,env(safe-area-inset-top))]">
          <Clock />
        </div>
        <div className="absolute left-1/2 top-0 -translate-x-1/2 pt-[max(1rem,env(safe-area-inset-top))]">
          <RetroBadge />
        </div>
        <div className="absolute right-0 top-0 pr-[max(1rem,env(safe-area-inset-right))] pt-[max(1rem,env(safe-area-inset-top))]">
          <SocialLinks />
        </div>
      </header>

      {/* Bottom-anchored player */}
      <div className="mt-auto flex w-full flex-col items-center gap-3 px-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] pb-[max(1.25rem,env(safe-area-inset-bottom))]">
        <div className="flex w-full max-w-xl items-center overflow-hidden rounded-full border border-white/10 bg-gradient-to-b from-white/[0.15] to-white/[0.055] px-1 py-1.5 shadow-[0_16px_48px_-12px_rgba(0,0,0,0.8),inset_0_1px_0_rgba(255,255,255,0.2)] backdrop-blur-3xl backdrop-saturate-[1.7]">
          <div className="animate-marquee flex w-max whitespace-nowrap">
            {[0, 1].map((copy) => (
              <span
                key={copy}
                className="px-4 font-mono text-[10px] font-semibold uppercase tracking-[0.3em] text-accent [text-shadow:0_0_10px_rgba(245,165,36,0.5)]"
              >
                ♪ Old is gold ♪ Relive your childhood ♪ Classic Bollywood hits
                ♪ Rewind the 80s
              </span>
            ))}
          </div>
        </div>
        <MusicPlayer />
      </div>
    </main>
  );
}
