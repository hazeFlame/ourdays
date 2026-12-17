import { Heart } from "lucide-react"

import { LoginForm } from "@/components/auth/login-form"
import { FallingPetals } from "@/components/effects/falling-petals"
import { pexelsImage } from "@/components/effects/page-hero"
import { Reveal } from "@/components/effects/reveal"
import { getSafeAuthRedirect } from "@/lib/auth-redirect"
import { redirectIfAuthenticated } from "@/lib/auth-session"

type LoginPageProps = {
  searchParams: Promise<{
    callbackURL?: string | string[]
  }>
}

const COVER_LINES = [
  { index: "01", text: "上传照片，把日子钉进相册" },
  { index: "02", text: "编辑情书，一封一封慢慢写" },
  { index: "03", text: "维护纪念日，不错过任何一天" },
]

/**
 * 杂志封面式登录页：左侧出血照片压超大刊名与封面导读，
 * 右侧纸面细线表单栏。移动端封面在上、表单在下。
 */
export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams
  const callbackURL = getSafeAuthRedirect(params.callbackURL)

  await redirectIfAuthenticated(callbackURL)

  return (
    <div className="grid min-h-[calc(100svh-8rem)] lg:grid-cols-[1.25fr_1fr]">
      {/* —— 封面：出血照片 + 超大刊名 —— */}
      <section className="relative isolate min-h-[58svh] overflow-hidden lg:min-h-full">
        {/* 情侣海边日落全屏背景，缓慢推近 */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          alt="情侣在海边看日落"
          className="animate-ken-burns absolute inset-0 -z-20 h-full w-full object-cover"
          fetchPriority="high"
          src={pexelsImage(5785090, 1920)}
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-black/45 via-black/10 to-black/65" />
        <div className="hero-aurora pointer-events-none absolute inset-0 -z-10 opacity-60 mix-blend-screen" />
        <FallingPetals className="pointer-events-none absolute inset-0 h-full w-full" />

        <div className="flex h-full flex-col px-6 py-8 text-white sm:px-10 sm:py-10 lg:px-14">
          {/* 刊头 */}
          <div className="border-t-[3px] border-white pt-1.5">
            <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-t border-white/70 pt-3">
              <p className="text-micro tracking-[0.4em] uppercase">
                A magazine for two
              </p>
              <p className="text-micro tracking-[0.4em] uppercase">
                订阅者入口 · Members
              </p>
            </div>
          </div>

          <Reveal>
            <p className="mt-8 flex items-center gap-3 text-micro tracking-[0.45em] text-white/75 uppercase sm:mt-10">
              <Heart className="animate-heartbeat size-3.5 fill-rose-light text-rose-light" />
              Welcome back
            </p>
            <h1 className="mt-3 font-serif text-[17vw] leading-[0.95] font-medium tracking-tight sm:text-8xl lg:text-[7.5rem] xl:text-[8.5rem]">
              Our
              <span className="text-rose-light italic"> Days</span>
            </h1>
            <p className="mt-4 font-serif text-xl tracking-[0.55em] text-white/90 sm:text-2xl">
              后 台 入 口
            </p>
          </Reveal>

          {/* 竖排边注 */}
          <p
            aria-hidden
            className="writing-vertical absolute top-1/2 right-5 hidden -translate-y-1/2 font-serif text-sm text-white/70 lg:block"
          >
            两个人的杂志，只发行给彼此
          </p>

          {/* 封面导读 */}
          <div className="mt-auto pt-14">
            <ul className="max-w-md">
              {COVER_LINES.map((line) => (
                <li
                  key={line.index}
                  className="flex items-baseline gap-4 border-t border-white/35 py-3 last:border-b"
                >
                  <span className="font-mono text-caption text-rose-light">
                    {line.index}
                  </span>
                  <span className="font-serif text-base tracking-wide sm:text-lg">
                    {line.text}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-micro tracking-wider text-white/45">
              氛围照片来自 Pexels
            </p>
          </div>
        </div>
      </section>

      {/* —— 纸面表单栏 —— */}
      <section className="relative flex items-center border-t-[3px] border-foreground px-6 py-14 sm:px-10 lg:border-t-0 lg:border-l lg:border-border lg:px-14 dark:border-paper/70 lg:dark:border-border">
        <p
          aria-hidden
          className="writing-vertical absolute top-10 right-5 hidden font-serif text-sm text-muted-foreground/60 xl:block"
        >
          登录之后，继续写我们的日子
        </p>
        <Reveal className="w-full max-w-md">
          <p className="flex items-center gap-3 text-micro tracking-[0.45em] text-rose uppercase">
            <span className="h-px w-10 bg-rose" aria-hidden />
            Subscribers only
          </p>
          <h2 className="mt-5 font-serif text-5xl leading-tight font-medium tracking-wide sm:text-6xl">
            登录
          </h2>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">
            登录后可以上传照片、编辑情书和维护纪念日。
          </p>

          <div className="mt-10 border-t border-foreground/60 pt-9 dark:border-paper/40">
            <LoginForm callbackURL={callbackURL} />
          </div>

          <div className="mt-12 border-t-[3px] border-foreground pt-1.5 dark:border-paper/70">
            <p className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-t border-foreground/70 pt-3 text-micro tracking-[0.3em] text-muted-foreground uppercase dark:border-paper/40">
              <span>Our Days · 后台</span>
              <span>仅限我们两个人</span>
            </p>
          </div>
        </Reveal>
      </section>
    </div>
  )
}
