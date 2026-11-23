"use client";

import type { PromoAppMode } from "@/components/promo/promoScenes";
import {
  CALC_CHIP_BASE_CLS,
  CALC_CHIP_GROUP_CLS,
  headerChipStateCls,
} from "@/components/finance/ui/CalcFormChrome";
import { Landmark } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

export function PromoShell(props: {
  mode: PromoAppMode;
  children: ReactNode;
}) {
  const modeTabClass = (active: boolean) =>
    cn(
      CALC_CHIP_BASE_CLS,
      "flex-1 px-2.5 py-2 text-xs",
      headerChipStateCls(active),
    );

  const showTabs = props.mode !== "none" && props.mode !== "reports";

  return (
    <>
      <header className="llp-app-header border-b border-[#c3c6d7] bg-[#f8f9ff]">
        <div className="app-shell py-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#004ac6]/10 text-[#004ac6]">
                <Landmark className="h-5 w-5" aria-hidden />
              </span>
              <div>
                <h1 className="text-base font-bold text-[#0b1c30] md:text-lg">
                  Finansman Hesaplayıcı
                </h1>
                <p className="text-xs font-medium text-[#434655]">
                  Makine Finansmanı · Banka görünümü
                </p>
              </div>
            </div>
            <span className="rounded-full border border-[#c3c6d7] bg-white px-3 py-1 text-[11px] font-semibold text-[#004ac6]">
              Kurumsal tanıtım
            </span>
          </div>
          {showTabs ? (
            <div className={cn("llp-mode-tabs mt-3 w-full", CALC_CHIP_GROUP_CLS)}>
              <div
                className={modeTabClass(props.mode === "forward")}
                aria-hidden
              >
                İleri Hesaplama
              </div>
              <div
                className={modeTabClass(props.mode === "reverse")}
                aria-hidden
              >
                Geri Hesaplama
              </div>
              <div
                className={modeTabClass(props.mode === "paymentPlan")}
                aria-hidden
              >
                3 Ay Ödemesiz & Balon
              </div>
            </div>
          ) : null}
        </div>
      </header>
      <main className="app-shell finance-main py-4">{props.children}</main>
    </>
  );
}
