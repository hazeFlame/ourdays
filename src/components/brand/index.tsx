import * as React from "react"
import { cn } from "@/lib/utils"

/** English micro-label above section titles (editorial kicker). */
export function Kicker({ className, ...props }: React.ComponentProps<"p">) {
  return <p className={cn("memory-kicker", className)} {...props} />
}

/** Bold-editorial chapter heading: giant "01 PHOTOS" filling the row,
 *  thick rule above, Chinese subtitle under a hairline. */
export function ChapterHeading({ index, en, zh, className }: { index: string; en: string; zh: string; className?: string }) {
  return (
    <div className={cn("border-t-4 border-ink pt-4 dark:border-paper", className)}>
      <h2 className="flex flex-wrap items-baseline gap-x-5 font-serif text-[clamp(3rem,8vw,5.5rem)] leading-[0.95] font-light tracking-tight uppercase">
        <span className="text-outline-rose">{index}</span>
        <span>{en}</span>
      </h2>
      <div className="mt-4 flex items-center gap-5 border-t border-ink/30 pt-3 dark:border-paper/30">
        <p className="font-serif text-lg tracking-[0.2em] sm:text-xl">{zh}</p>
        <span className="h-px flex-1 bg-ink/20 dark:bg-paper/20" aria-hidden />
        <span className="font-mono text-micro tracking-[0.3em] text-muted-foreground uppercase">No. {index}</span>
      </div>
    </div>
  )
}

/** Frosted glass panel; tone="night" for starry sections, "light" for paper. */
export function GlassPanel({ tone = "night", className, ...props }: React.ComponentProps<"div"> & { tone?: "night" | "light" }) {
  return (
    <div className={cn(
      tone === "night"
        ? "rounded-2xl border border-white/15 bg-white/[0.07] shadow-night backdrop-blur-md"
        : "rounded-3xl border border-white/25 bg-white/12 backdrop-blur-xl",
      className)} {...props} />
  )
}

/** Card with rose glow on hover and a gradient top rule. */
export function GlowCard({ className, children, ...props }: React.ComponentProps<"div">) {
  return (
    <div className={cn("group relative overflow-hidden rounded-xl border border-border/60 bg-card transition duration-500 hover:-translate-y-1 hover:border-rose/40 hover:shadow-rose-soft", className)} {...props}>
      <span aria-hidden className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-rose/70 to-transparent opacity-0 transition duration-500 group-hover:opacity-100" />
      {children}
    </div>
  )
}

/** Polaroid frame with optional washi-tape scrapbook accent. */
export function Polaroid({ src, alt, caption, tape = false, className, imgClassName }: {
  src: string; alt: string; caption?: string; tape?: boolean; className?: string; imgClassName?: string
}) {
  return (
    <figure className={cn("relative bg-white p-2.5 pb-3 shadow-lift dark:bg-card", className)}>
      {tape && <span aria-hidden className="absolute -top-2.5 left-1/2 z-10 h-5 w-20 -translate-x-1/2 -rotate-3 bg-rose-soft/50 backdrop-blur-[1px]" />}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={alt} loading="lazy" className={cn("aspect-[4/5] w-full object-cover", imgClassName)} />
      {caption && <figcaption className="pt-2.5 text-center font-hand text-sm text-ink/70 dark:text-paper/70">{caption}</figcaption>}
    </figure>
  )
}

/** Rose outline count badge, e.g. 已收藏 X 封. */
export function CountBadge({ className, ...props }: React.ComponentProps<"span">) {
  return <span className={cn("inline-flex items-center gap-2 rounded-full border border-rose/40 bg-rose/10 px-3.5 py-1.5 text-caption tracking-wide text-rose", className)} {...props} />
}
