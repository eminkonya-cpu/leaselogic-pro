"use client";

import { cn } from "@/lib/utils";
import { CalendarClock, RotateCcw, TrendingUp } from "lucide-react";

export type AppCalcMode = "forward" | "reverse" | "paymentPlan";

const ITEMS: {
  id: AppCalcMode;
  label: string;
  icon: typeof TrendingUp;
}[] = [
  { id: "forward", label: "İleri", icon: TrendingUp },
  { id: "reverse", label: "Geri", icon: RotateCcw },
  { id: "paymentPlan", label: "3 Ay", icon: CalendarClock },
];

export function MobileAppNav(props: {
  mode: AppCalcMode;
  onModeChange: (mode: AppCalcMode) => void;
}) {
  return (
    <nav
      className="llp-mobile-app-nav lg:hidden"
      aria-label="Hesaplama"
    >
      <div className="mx-auto grid max-w-lg grid-cols-3">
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
                "flex min-h-[52px] flex-col items-center justify-center gap-0.5 px-2 py-1.5 text-[11px] font-semibold",
                active ? "text-[#0B1F44]" : "text-[#5b6b82]",
              )}
            >
              <Icon
                className="h-5 w-5"
                strokeWidth={active ? 2.4 : 1.8}
                aria-hidden
              />
              {item.label}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
