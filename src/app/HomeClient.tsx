"use client";

import CatalogAdminEditor from "@/components/admin/CatalogAdminEditor";
import { CatalogProvider } from "@/contexts/CatalogContext";
import AnnualForwardCalculator from "@/components/finance/AnnualForwardCalculator";
import AnnualReverseCalculator from "@/components/finance/AnnualReverseCalculator";
import ForwardCalculator from "@/components/finance/ForwardCalculator";
import {
  type PaymentFrequency,
} from "@/components/finance/PaymentFrequencySelector";
import LeasingPaymentPlanCalculator from "@/components/finance/LeasingPaymentPlanCalculator";
import ReverseCalculator from "@/components/finance/ReverseCalculator";
import { ReportAuthorProvider } from "@/components/finance/reports/ReportAuthorContext";
import {
  BankUiProvider,
  BankUiThemeToggle,
} from "@/components/finance/ui/BankUiProvider";
import { formatReportPreparedByName } from "@/lib/reportPreparedBy";
import {
  CALC_CHIP_BASE_CLS,
  CALC_CHIP_GROUP_CLS,
  headerChipStateCls,
} from "@/components/finance/ui/CalcFormChrome";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { getSupabaseBrowserClient, signOutLocally } from "@/lib/supabase";
import { usePersistentState } from "@/lib/usePersistentState";
import { AppFooter } from "@/components/app/AppFooter";
import { MobileAppNav } from "@/components/app/MobileAppNav";
import { useRouter } from "next/navigation";
import {
  LoaderCircle,
  Landmark,
  LogOut,
  UserCircle,
} from "lucide-react";
import { useEffect, useState } from "react";

function StitchFooter() {
  return (
    <footer className="mt-8 hidden border-t border-[#c3c6d7] bg-white lg:block">
      <div className="app-shell flex flex-col items-center justify-between gap-4 py-8 md:flex-row">
        <span className="text-center text-sm font-semibold text-[#0b1c30] md:text-left">
          © {new Date().getFullYear()} LeaseLogic Pro. Hesaplamalar bilgilendirme
          amaçlıdır.
        </span>
        <div className="flex flex-wrap items-center justify-center gap-6 text-sm text-[#565e74]">
          <span>İletişim</span>
          <span>Kullanım Koşulları</span>
          <span>Gizlilik Politikası</span>
        </div>
      </div>
    </footer>
  );
}

export function CalculatorApp({
  userEmail,
  canEditCatalog,
  onSignOut,
  isSigningOut,
}: {
  userEmail: string;
  canEditCatalog: boolean;
  onSignOut: () => Promise<void>;
  isSigningOut: boolean;
}) {
  const [mode, setMode] = usePersistentState<"forward" | "reverse" | "paymentPlan">(
    "llp:home:mode",
    "forward"
  );
  const [paymentFrequency, setPaymentFrequency] =
    usePersistentState<PaymentFrequency>(
      "llp:home:payment-frequency",
      "monthly"
    );
  const [appView, setAppView] = usePersistentState<"calculator" | "catalog-admin">(
    "llp:home:app-view",
    "calculator",
  );

  const stitchPaymentProps = {
    paymentFrequency,
    onPaymentFrequencyChange: setPaymentFrequency,
  };

  const modeTabClass = (active: boolean) =>
    cn(
      CALC_CHIP_BASE_CLS,
      "flex-1 px-2.5 py-2 text-xs max-lg:px-2 max-lg:py-2 max-lg:text-xs",
      headerChipStateCls(active),
    );

  const preparedBy = formatReportPreparedByName({ email: userEmail });

  return (
    <CatalogProvider>
    <BankUiProvider>
    <ReportAuthorProvider name={preparedBy}>
      <header className="llp-app-header sticky top-0 z-50 border-b border-[#c3c6d7] bg-[#f8f9ff]">
        <div className="app-shell py-3 max-lg:py-2.5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2 sm:gap-3">
              <img
                src="/icons/apple-touch-icon.png"
                alt=""
                className="h-8 w-8 rounded-[9px] lg:hidden"
              />
              <span className="llp-brand-mark hidden lg:inline-flex" aria-hidden>
                <Landmark className="h-4 w-4" />
              </span>
              <h1 className="truncate text-base font-bold text-[#0b1c30] md:text-lg">
                <span className="lg:hidden">LeaseLogic Pro</span>
                <span className="hidden lg:inline">Finansman Hesaplayıcı</span>
              </h1>
              <span className="llp-app-tagline hidden text-xs font-medium text-[#434655] md:inline md:text-[13px]">
                Makine Finansmanı Maliyet Analizi
              </span>
            </div>

            <div className="flex shrink-0 items-center gap-2 text-xs">
              <BankUiThemeToggle className="hidden md:flex" />
              {canEditCatalog ? (
                <Button
                  type="button"
                  variant="outline"
                  className="hidden h-8 border-[#c3c6d7] text-xs font-semibold text-[#565e74] md:inline-flex"
                  onClick={() =>
                    setAppView((v) =>
                      v === "calculator" ? "catalog-admin" : "calculator",
                    )
                  }
                >
                  {appView === "calculator"
                    ? "Fiyat listesi yönetimi"
                    : "Hesaplayıcıya dön"}
                </Button>
              ) : null}
              <span className="llp-user-chip hidden items-center gap-2 rounded-full bg-[#eff4ff] px-2.5 py-1 text-[11px] font-semibold text-[#0b1c30] md:inline-flex md:text-xs">
                <UserCircle className="h-4 w-4 text-[#004ac6]" aria-hidden />
                {userEmail}
              </span>
              <Button
                type="button"
                className="llp-signout h-8 gap-1.5 text-xs font-semibold bg-[#004ac6] hover:bg-[#2563eb] max-lg:w-8 max-lg:px-0"
                onClick={onSignOut}
                disabled={isSigningOut}
                aria-label="Çıkış Yap"
              >
                {isSigningOut ? (
                  <LoaderCircle className="animate-spin" aria-hidden />
                ) : (
                  <LogOut className="h-4 w-4" aria-hidden />
                )}
                <span className="max-lg:hidden">Çıkış Yap</span>
              </Button>
            </div>
          </div>

          {appView === "calculator" ? (
            <div
              className={cn(
                CALC_CHIP_GROUP_CLS,
                "llp-mode-tabs mt-3 hidden w-full lg:flex",
              )}
            >
              <button
                type="button"
                data-promo-mode="forward"
                data-active={mode === "forward" ? "true" : "false"}
                onClick={() => setMode("forward")}
                className={modeTabClass(mode === "forward")}
              >
                İleri Hesaplama
              </button>
              <button
                type="button"
                data-promo-mode="reverse"
                data-active={mode === "reverse" ? "true" : "false"}
                onClick={() => setMode("reverse")}
                className={modeTabClass(mode === "reverse")}
              >
                Geri Hesaplama
              </button>
              <button
                type="button"
                data-promo-mode="paymentPlan"
                data-active={mode === "paymentPlan" ? "true" : "false"}
                onClick={() => setMode("paymentPlan")}
                className={modeTabClass(mode === "paymentPlan")}
              >
                3 Ay Ödemesiz & Balon
              </button>
            </div>
          ) : null}
        </div>
      </header>

      {appView === "catalog-admin" ? (
        <CatalogAdminEditor
          userEmail={userEmail}
          onBack={() => setAppView("calculator")}
        />
      ) : (
        <>
      <main className="app-shell finance-main py-4 lg:py-5">
        {mode === "paymentPlan" ? (
          <LeasingPaymentPlanCalculator />
        ) : paymentFrequency === "monthly" ? (
          mode === "forward" ? (
            <ForwardCalculator {...stitchPaymentProps} />
          ) : (
            <ReverseCalculator {...stitchPaymentProps} />
          )
        ) : mode === "forward" ? (
          <AnnualForwardCalculator {...stitchPaymentProps} />
        ) : (
          <AnnualReverseCalculator {...stitchPaymentProps} />
        )}
      </main>

      <StitchFooter />
      <AppFooter />
      {appView === "calculator" ? (
        <MobileAppNav mode={mode} onModeChange={setMode} />
      ) : null}
        </>
      )}
    </ReportAuthorProvider>
    </BankUiProvider>
    </CatalogProvider>
  );
}

export function HomeClient({
  userEmail,
  canEditCatalog,
}: {
  userEmail: string;
  canEditCatalog: boolean;
}) {
  const router = useRouter();
  const [isSigningOut, setIsSigningOut] = useState(false);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      return;
    }

    // Baska sekmede cikis yapilirsa ya da oturum duserse giris sayfasina don.
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") {
        router.replace("/login");
        router.refresh();
      }
    });

    return () => subscription.unsubscribe();
  }, [router]);

  const handleSignOut = async () => {
    const supabase = getSupabaseBrowserClient();

    setIsSigningOut(true);
    try {
      await supabase?.auth.signOut();
    } catch {
      // ag hatasi: yerelde temizle
    } finally {
      await signOutLocally(supabase);
      router.replace("/login");
      router.refresh();
    }
  };

  return (
    <CalculatorApp
      userEmail={userEmail}
      canEditCatalog={canEditCatalog}
      onSignOut={handleSignOut}
      isSigningOut={isSigningOut}
    />
  );
}
