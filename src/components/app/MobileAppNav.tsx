"use client";

import { cn } from "@/lib/utils";
import { CalendarClock, RotateCcw, TrendingUp } from "lucide-react";

export type AppCalcMode = "forward" | "reverse" | "paymentPlan";

const ITEMS: {
  id: AppCalcMode;
  label: string;
  hint: string;
  icon: typeof TrendingUp;
}[] = [
  { id: "forward", label: "İleri", hint: "Hesaplama", icon: TrendingUp },
  { id: "reverse", label: "Geri", hint: "Hesaplama", icon: RotateCcw },
  { id: "paymentPlan", label: "3 Ay", hint: "Ödemesiz", icon: CalendarClock },
];

export function MobileAppNav(props: {
  mode: AppCalcMode;
  onModeChange: (mode: AppCalcMode) => void;
}) {
  return (
    <nav className="llp-mobile-app-nav lg:hidden" aria-label="Hesaplama">
      <div className="mx-auto grid max-w-lg grid-cols-3 gap-1 px-2 pt-1.5">
        {ITEMS.map((item) => {
          const active = props.mode === item.id;
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => props.onModeChange(item.id)}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex min-h-[58px] flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1.5",
                active
                  ? "bg-white text-[#0B1F44] shadow-sm"
                  : "text-[#C7D2E3]",
              )}
            >
              <Icon
                className="h-6 w-6"
                strokeWidth={active ? 2.5 : 1.9}
                aria-hidden
              />
              <span className="text-[13px] font-bold leading-none">
                {item.label}
              </span>
              <span
                className={cn(
                  "text-[10px] font-semibold leading-none",
                  active ? "text-[#1B4285]" : "text-[#8FA0B8]",
                )}
              >
                {item.hint}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
