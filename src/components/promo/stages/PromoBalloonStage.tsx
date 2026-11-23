"use client";

import { GRACE_BALLOON_MODULE_TITLE } from "@/components/finance/LeasingPaymentPlanCalculator";
import { formatNumber } from "@/components/finance/format";
import FinanceKpiStrip, {
  type FinanceKpiItem,
} from "@/components/finance/ui/FinanceKpiStrip";
import SectionCard from "@/components/finance/ui/SectionCard";
import { PrintableGraceBalloonSummaryContent } from "@/components/finance/PrintableGraceBalloonSummary";
import { buildPromoGraceBalloonPlan } from "@/lib/promoDemoData";
import { buildPromoGraceBalloonSummaryProps } from "@/lib/promoReportProps";
import { useMemo } from "react";

export function PromoBalloonStage() {
  const { result } = useMemo(() => buildPromoGraceBalloonPlan(), []);
  const summaryProps = useMemo(() => buildPromoGraceBalloonSummaryProps(), []);
  const summary = result.summary;
  const rows = result.rows.slice(0, 10);

  const kpis: FinanceKpiItem[] = [
    {
      label: "Aylık taksit",
      value: summary.equalNormalInstallment,
      hint: "Ödemeli aylar",
      currencySymbol: "€",
    },
    {
      label: "Toplam balon",
      value: summary.totalBalloon,
      hint: "Plan içi balonlar",
      currencySymbol: "€",
    },
    {
      label: "Müşteri toplam",
      value: summary.customerTotalPayment,
      hint: "KDV hariç",
      currencySymbol: "€",
      accent: "navy",
    },
    {
      label: "Finansman maliyeti",
      value: summary.totalFinanceInterest,
      hint: "Vade farkı",
      currencySymbol: "€",
      accent: "orange",
    },
  ];

  return (
    <div className="space-y-4">
      <SectionCard title={GRACE_BALLOON_MODULE_TITLE}>
        <FinanceKpiStrip items={kpis} />
        <div className="mt-4 overflow-hidden rounded-lg border border-[#c3c6d7]">
          <table className="w-full border-collapse text-xs">
            <thead className="bg-[#f1f5f9] text-left text-[10px] font-bold uppercase tracking-wide text-[#64748b]">
              <tr>
                <th className="px-2 py-2">Ay</th>
                <th className="px-2 py-2">Mod</th>
                <th className="px-2 py-2 text-right">Taksit</th>
                <th className="px-2 py-2 text-right">Balon</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.month} className="border-t border-[#f1f5f9]">
                  <td className="px-2 py-1.5 tabular-nums">{row.month}</td>
                  <td className="px-2 py-1.5">
                    {row.mode === "grace" ? "Ödemesiz" : "Ödemeli"}
                  </td>
                  <td className="px-2 py-1.5 text-right tabular-nums">
                    {formatNumber(row.normalInstallment, { decimals: 2 })} €
                  </td>
                  <td className="px-2 py-1.5 text-right tabular-nums">
                    {formatNumber(row.balloonPayment, { decimals: 2 })} €
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>
      <div className="origin-top scale-[0.92] transform">
        <PrintableGraceBalloonSummaryContent
          {...summaryProps}
          className="rounded-xl border border-[#cbd5e1] p-4 shadow-sm"
        />
      </div>
    </div>
  );
}
