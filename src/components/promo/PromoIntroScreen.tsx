"use client";

import { ArrowRight, BarChart3, Landmark, ShieldCheck, Sparkles } from "lucide-react";

export function PromoIntroScreen(props: { onStart: () => void }) {
  return (
    <div className="relative min-h-dvh overflow-hidden bg-[#070f1c] text-white">
      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            "radial-gradient(circle at 20% 20%, #0f766e 0%, transparent 45%), radial-gradient(circle at 80% 0%, #004ac6 0%, transparent 40%)",
        }}
      />
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.04)_1px,transparent_1px)] bg-[size:48px_48px]" />

      <div className="relative mx-auto flex min-h-dvh max-w-5xl flex-col justify-center px-6 py-12">
        <div className="flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#004ac6]/20 ring-1 ring-[#99f6e4]/30">
            <Landmark className="h-6 w-6 text-[#99f6e4]" aria-hidden />
          </span>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#99f6e4]">
              LeaseLogic Pro
            </p>
            <p className="text-sm font-medium text-white/70">
              Kurumsal makine finansmanı platformu
            </p>
          </div>
        </div>

        <h1 className="mt-8 max-w-3xl font-serif text-4xl font-bold leading-[1.1] tracking-tight md:text-5xl">
          Maliyeti görün, senaryoyu yönetin, raporu saniyeler içinde alın.
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/80 md:text-lg">
          İleri ve geri hesaplama, ödemesiz dönem ve balon planları — banka
          standardında arayüz ve yönetim özeti raporları tek ekranda.
        </p>

        <ul className="mt-10 grid gap-3 sm:grid-cols-3">
          {[
            {
              icon: BarChart3,
              title: "Senaryo motoru",
              text: "Sade makine, her şey dahil, kur avantajı",
            },
            {
              icon: ShieldCheck,
              title: "Güvenli erişim",
              text: "Yetkili kullanıcı ve kurumsal oturum",
            },
            {
              icon: Sparkles,
              title: "Yönetim raporu",
              text: "PDF / yazdır — karar toplantıları için",
            },
          ].map((item) => (
            <li
              key={item.title}
              className="rounded-xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm"
            >
              <item.icon className="h-5 w-5 text-[#99f6e4]" aria-hidden />
              <p className="mt-2 text-sm font-bold">{item.title}</p>
              <p className="mt-1 text-xs leading-relaxed text-white/65">
                {item.text}
              </p>
            </li>
          ))}
        </ul>

        <div className="mt-12 flex flex-wrap items-center gap-4">
          <button
            type="button"
            data-promo-action="intro-start"
            onClick={props.onStart}
            className="inline-flex items-center gap-2 rounded-full bg-[#004ac6] px-6 py-3 text-sm font-bold text-white shadow-lg shadow-[#004ac6]/40 transition hover:bg-[#2563eb]"
          >
            Kurumsal demoyu başlat
            <ArrowRight className="h-4 w-4" aria-hidden />
          </button>
          <p className="text-xs text-white/50">
            Tanıtım kaydı · gerçek arayüz · demo veriler
          </p>
        </div>
      </div>
    </div>
  );
}
