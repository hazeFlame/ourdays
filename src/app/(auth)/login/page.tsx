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

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams
  const callbackURL = getSafeAuthRedirect(params.callbackURL)

  await redirectIfAuthenticated(callbackURL)

  return (
    <div className="relative isolate flex min-h-[calc(100vh-8rem)] items-center justify-center overflow-hidden px-4 py-14">
      {/* 情侣海边日落全屏背景，缓慢推近 */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        alt="情侣在海边看日落"
        className="animate-ken-burns absolute inset-0 -z-20 h-full w-full object-cover"
        fetchPriority="high"
        src={pexelsImage(5785090, 1920)}
      />
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-black/35 via-black/15 to-black/55" />
      <div className="hero-aurora pointer-events-none absolute inset-0 -z-10 opacity-60 mix-blend-screen" />
      <FallingPetals className="pointer-events-none absolute inset-0 h-full w-full" />

      <Reveal className="w-full max-w-sm">
        <div className="space-y-6 rounded-3xl border border-white/25 bg-white/12 p-7 shadow-[0_36px_80px_-28px_rgba(0,0,0,0.65)] backdrop-blur-xl sm:p-8">
          <div className="space-y-3 text-center">
            <span className="animate-float-slow mx-auto grid size-12 place-items-center rounded-full bg-gradient-to-br from-[#d96c82] to-[#c5a880] text-white shadow-lg shadow-[#d96c82]/50">
              <Heart className="animate-heartbeat size-5 fill-white" />
            </span>
            <p className="text-[10px] tracking-[0.35em] text-white/65 uppercase">
              Welcome back
            </p>
            <h1 className="text-3xl font-light tracking-tight text-white">
              后台入口
            </h1>
            <p className="text-sm leading-relaxed text-white/80">
              登录后可以上传照片、编辑情书和维护纪念日。
            </p>
          </div>
          {/* 毛玻璃卡内把表单控件调成深色玻璃风（不改表单组件本身） */}
          <div className="[&_input]:border-white/30 [&_input]:bg-white/15 [&_input]:text-white [&_input]:placeholder:text-white/50 [&_input]:backdrop-blur-md [&_label]:text-white/90">
            <LoginForm callbackURL={callbackURL} />
          </div>
          <p className="text-center text-[10px] tracking-wider text-white/45">
            氛围照片来自 Pexels
          </p>
        </div>
      </Reveal>
    </div>
  )
}
