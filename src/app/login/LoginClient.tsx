"use client";

import { AppFooter } from "@/components/app/AppFooter";
import LoginRatesBar from "@/components/finance/LoginRatesBar";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { checkAuthorizedAccess } from "@/lib/authorizedAccess";
import {
  getSupabaseBrowserClient,
  isInvalidRefreshTokenError,
  signOutLocally,
} from "@/lib/supabase";
import { LoaderCircle, ShieldAlert } from "lucide-react";
import { useRouter } from "next/navigation";
import { type FormEvent, useEffect, useState } from "react";

export function LoginClient({
  configured,
  initialMessage,
  initiallyDenied,
  signOutOnMount,
}: {
  configured: boolean;
  initialMessage: string;
  initiallyDenied: boolean;
  signOutOnMount: boolean;
}) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState(initialMessage);
  const [denied, setDenied] = useState(initiallyDenied);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!signOutOnMount) {
      return;
    }
    void signOutLocally(getSupabaseBrowserClient());
  }, [signOutOnMount]);

  const handleSignIn = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const supabase = getSupabaseBrowserClient();

    if (!configured || !supabase) {
      setMessage("Supabase baglantisi bulunamadi.");
      return;
    }

    setIsSubmitting(true);
    setMessage("");
    setDenied(false);

    const normalizedEmail = email.trim().toLowerCase();

    await signOutLocally(supabase);

    const { data, error } = await supabase.auth.signInWithPassword({
      email: normalizedEmail,
      password,
    });

    if (error || !data.session) {
      setMessage(
        error && isInvalidRefreshTokenError(error)
          ? "Oturum suresi dolmus. Tekrar giris yapin."
          : (error?.message ?? "Giris yapilamadi."),
      );
      setIsSubmitting(false);
      return;
    }

    const access = await checkAuthorizedAccess(
      supabase,
      data.session.user.email ?? normalizedEmail,
    );

    if (!access.allowed) {
      setMessage(access.reason);
      setDenied(!access.transient);
      await signOutLocally(supabase);
      setIsSubmitting(false);
      return;
    }

    // Oturum cerezi yazildi; sunucu artik ana sayfayi acar.
    router.replace("/");
    router.refresh();
  };

  return (
    <div className="min-h-dvh bg-[#EEF1F6]">
      <header className="border-b-2 border-[#D6A93A] bg-gradient-to-r from-[#071631] via-[#0B1F44] to-[#12305F] pt-[env(safe-area-inset-top)] text-white">
        <div className="mx-auto flex max-w-md items-center gap-3 px-4 py-4">
          <img
            src="/icons/apple-touch-icon.png"
            alt=""
            className="h-10 w-10 rounded-[10px]"
          />
          <div className="leading-tight">
            <div className="text-base font-bold tracking-tight">LeaseLogic Pro</div>
            <div className="text-xs font-medium text-[#A9B8D0]">
              Giriş için yetkili hesap gerekir
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto flex min-h-[calc(100dvh-88px)] max-w-md items-center px-4 py-8">
        <div className="w-full">
          <Card className="border-[#DDE3EC] bg-white shadow-sm">
            <CardHeader className="space-y-2 pb-2">
              <LoginRatesBar />
              <CardTitle>Giriş Yap</CardTitle>
              <CardDescription>
                Yönetici tarafından tanımlanan hesap bilgilerinizle oturum açın.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form className="space-y-4" onSubmit={handleSignIn}>
                <div className="space-y-2">
                  <label
                    htmlFor="email"
                    className="text-sm font-bold text-slate-700"
                  >
                    E-posta
                  </label>
                  <Input
                    id="email"
                    type="email"
                    autoComplete="username"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="ornek@firma.com"
                    required
                    className="h-11"
                  />
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="password"
                    className="text-sm font-bold text-slate-700"
                  >
                    Şifre
                  </label>
                  <Input
                    id="password"
                    type="password"
                    autoComplete="current-password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="Şifrenizi girin"
                    required
                    className="h-11"
                  />
                </div>

                {message ? (
                  <Alert variant={denied ? "destructive" : "default"}>
                    <ShieldAlert aria-hidden />
                    <AlertTitle>
                      {denied
                        ? "Erişim kapalı"
                        : "Bilgilendirme"}
                    </AlertTitle>
                    <AlertDescription>{message}</AlertDescription>
                  </Alert>
                ) : null}

                <Button
                  type="submit"
                  className="h-11 w-full bg-[#0B1F44] text-white hover:bg-[#12305F]"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <LoaderCircle className="animate-spin" aria-hidden />
                  ) : null}
                  Giriş Yap
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </main>

      <AppFooter />
    </div>
  );
}
