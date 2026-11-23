"use client";

import ForwardCalculatorLayout from "@/components/finance/ForwardCalculatorLayout";
import { useCatalogCategories } from "@/contexts/CatalogContext";
import { computeMonthlyForwardCalc } from "@/lib/forwardCalculatorCore";
import { resolveCatalogSelection } from "@/lib/catalogPrices";
import type { ForwardTabId } from "@/lib/forwardDisplayMetrics";
import {
  PROMO_CATALOG_SELECTION,
  PROMO_EXPENSES,
  PROMO_FORWARD_PARAMS,
} from "@/lib/promoDemoData";
import {
  promoCatalogToggle,
  promoExpenseChange,
  promoExpensesReplace,
  promoNoop,
  promoParamChange,
} from "@/components/promo/promoNoop";
import { useMemo } from "react";

export function PromoForwardStage(props: { activeTab: ForwardTabId }) {
  const { categories } = useCatalogCategories();
  const catalog = useMemo(
    () => resolveCatalogSelection(PROMO_CATALOG_SELECTION, categories),
    [categories],
  );
  const termMonths = Number(PROMO_FORWARD_PARAMS.term) || 36;
  const computedRates = useMemo(
    () => Array.from({ length: termMonths }, (_, i) => 50 + i * 0.08),
    [termMonths],
  );

  const calc = useMemo(
    () =>
      computeMonthlyForwardCalc({
        ...PROMO_FORWARD_PARAMS,
        machinePriceEuro: PROMO_FORWARD_PARAMS.machinePriceEuro,
        termMonths,
        catalogTotalEuro: catalog.totalEuro,
        catalogLines: catalog.lines,
        expenses: PROMO_EXPENSES,
        computedRates,
      }),
    [catalog.lines, catalog.totalEuro, termMonths, computedRates],
  );

  const baselineCalc = useMemo(
    () =>
      computeMonthlyForwardCalc({
        ...PROMO_FORWARD_PARAMS,
        financingSupportEuro: 0,
        machinePriceEuro: PROMO_FORWARD_PARAMS.machinePriceEuro,
        termMonths,
        catalogTotalEuro: catalog.totalEuro,
        catalogLines: catalog.lines,
        expenses: PROMO_EXPENSES,
        computedRates,
      }),
    [catalog.lines, catalog.totalEuro, termMonths, computedRates],
  );

  const financeFields =
    props.activeTab === "campaign"
      ? [
          { key: "downPaymentEuro", label: "Peşinat (€)" },
          { key: "term", label: "Vade (Ay)", decimals: 0 },
        ]
      : [
          { key: "downPaymentEuro", label: "Peşinat (€)" },
          { key: "term", label: "Vade (Ay)", decimals: 0 },
          { key: "euroInterest", label: "Euro Faiz Oranı (%)", step: "0.1" },
          { key: "tlInterest", label: "TL Faiz Oranı (%)", step: "0.1" },
        ];

  return (
    <ForwardCalculatorLayout
      activeTab={props.activeTab}
      setActiveTab={promoNoop}
      pdfCurrency="EUR"
      setPdfCurrency={promoNoop}
      params={PROMO_FORWARD_PARAMS}
      calc={calc}
      baselineCalc={baselineCalc}
      expenses={PROMO_EXPENSES}
      catalogSelection={PROMO_CATALOG_SELECTION}
      handleParamChange={promoParamChange}
      handleExpenseChange={promoExpenseChange}
      onExpensesReplace={promoExpensesReplace}
      handleCatalogToggle={promoCatalogToggle}
      handleCatalogClearAll={promoNoop}
      handleClearMachineFinance={promoNoop}
      handleClearExpenses={promoNoop}
      handlePrint={promoNoop}
      handleOpenSummaryReport={promoNoop}
      handleNewCalculation={promoNoop}
      handleRefreshEuroRate={promoNoop}
      machinePriceLabel="Makine Bedeli (€) KDV Hariç"
      financeCardTitle="Finansman Detayları"
      financeFields={financeFields}
      monthlyGrowthPct={0.15}
      setMonthlyGrowthPct={promoNoop}
      resetRates={promoNoop}
      computedRates={computedRates}
      paymentFrequency="monthly"
      onPaymentFrequencyChange={promoNoop}
      rateProjectionMonths={termMonths}
      comparisonTerm={termMonths}
    />
  );
}
