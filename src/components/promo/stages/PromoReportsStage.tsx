"use client";

import { PrintableCalculationSummaryContent } from "@/components/finance/PrintableCalculationSummary";
import { PrintableGraceBalloonSummaryContent } from "@/components/finance/PrintableGraceBalloonSummary";
import { PrintableReverseSummaryContent } from "@/components/finance/PrintableReverseSummary";
import {
  buildPromoCalculationSummaryProps,
  buildPromoGraceBalloonSummaryProps,
  buildPromoReverseSummaryProps,
} from "@/lib/promoReportProps";
import { cn } from "@/lib/utils";
import { useMemo } from "react";

export function PromoReportsStage(props: { phase: 0 | 1 | 2 }) {
  const grace = useMemo(() => buildPromoGraceBalloonSummaryProps(), []);
  const forward = useMemo(() => buildPromoCalculationSummaryProps(), []);
  const reverse = useMemo(() => buildPromoReverseSummaryProps(), []);

  const panels = [
    { key: "grace", node: <PrintableGraceBalloonSummaryContent {...grace} /> },
    {
      key: "forward",
      node: <PrintableCalculationSummaryContent {...forward} />,
    },
    { key: "reverse", node: <PrintableReverseSummaryContent {...reverse} /> },
  ] as const;

  return (
    <div className="relative min-h-[520px]">
      {panels.map((panel, index) => (
        <div
          key={panel.key}
          className={cn(
            "absolute inset-0 transition-opacity duration-700",
            props.phase === index ? "opacity-100" : "pointer-events-none opacity-0",
          )}
        >
          <div className="origin-top scale-[0.88] transform">
            <div className="rounded-xl border border-[#cbd5e1] bg-white p-4 shadow-md">
              {panel.node}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
