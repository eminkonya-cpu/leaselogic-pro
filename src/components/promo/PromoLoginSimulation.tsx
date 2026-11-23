"use client";

import LoginRatesBar from "@/components/finance/LoginRatesBar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Landmark, LockKeyhole, Mail } from "lucide-react";
import { useState } from "react";

export function PromoLoginSimulation(props: { onSuccess: () => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  return (
    <div className="min-h-dvh bg-gradient-to-br from-[#eef2ff] via-white to-[#f0fdfa]">
      <header className="border-b border-[#c3c6d7]/80 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-4">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#004ac6]/10 text-[#004ac6]">
            <Landmark className="h-5 w-5" aria-hidden />
          </span>
          <div>
            <p className="text-sm font-bold text-[#0b1c30]">LeaseLogic Pro</p>
            <p className="text-xs text-[#565e74]">Finansman Hesaplayıcı</p>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 lg:grid-cols-2 lg:items-center lg:py-16">
        <div className="hidden lg:block">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#0f766e]">
            Kurumsal erişim
          </p>
          <h2 className="mt-2 font-serif text-3xl font-bold leading-tight text-[#0b1c30]">
            Yetkili kullanıcılar için güvenli oturum
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-[#565e74]">
            Yönetim ve satış ekipleri aynı senaryo motorunu kullanır; katalog
            fiyatları merkezi güncellenir, raporlar standart formatta alınır.
          </p>
          <ul className="mt-6 space-y-2 text-sm text-[#434655]">
            <li>• Rol bazlı erişim ve oturum kaydı</li>
            <li>• Canlı euro / TL referans şeridi</li>
            <li>• Banka görünümü ile sunum kalitesi</li>
          </ul>
        </div>

        <div className="rounded-2xl border border-[#c3c6d7] bg-white p-6 shadow-xl md:p-8">
          <LoginRatesBar />
          <h3 className="mt-4 text-xl font-bold text-[#0b1c30]">Giriş yap</h3>
          <p className="mt-1 text-sm text-[#565e74]">
            Demo: kurumsal hesap bilgilerinizi girin.
          </p>

          <form
            className="mt-6 space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              props.onSuccess();
            }}
          >
            <div className="space-y-2">
              <label
                htmlFor="promo-email"
                className="flex items-center gap-1.5 text-sm font-semibold text-[#434655]"
              >
                <Mail className="h-4 w-4 text-[#004ac6]" aria-hidden />
                E-posta
              </label>
              <Input
                id="promo-email"
                data-promo-field="login-email"
                type="email"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="finans@demo-kurumsal.com"
                className="h-10"
              />
            </div>
            <div className="space-y-2">
              <label
                htmlFor="promo-password"
                className="flex items-center gap-1.5 text-sm font-semibold text-[#434655]"
              >
                <LockKeyhole className="h-4 w-4 text-[#004ac6]" aria-hidden />
                Şifre
              </label>
              <Input
                id="promo-password"
                data-promo-field="login-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="h-10"
              />
            </div>
            <Button
              type="submit"
              data-promo-action="login-submit"
              className="h-10 w-full bg-[#004ac6] text-sm font-bold hover:bg-[#2563eb]"
            >
              Güvenli oturum aç
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
