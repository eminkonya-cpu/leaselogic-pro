"use client";

import ReverseCalculatorLayout from "@/components/finance/ReverseCalculatorLayout";
import { useCatalogCategories } from "@/contexts/CatalogContext";
import { resolveCatalogSelection } from "@/lib/catalogPrices";
import { computeReverseBothLegs } from "@/lib/reverseFinanceCalc";
import { sumForwardExtraExpenses } from "@/lib/forwardCalculatorCore";
import {
  PROMO_CATALOG_SELECTION,
  PROMO_EXPENSES,
  PROMO_REVERSE_PARAMS,
} from "@/lib/promoDemoData";
import {
  promoCatalogToggle,
  promoExpenseChange,
  promoExpensesReplace,
  promoNoop,
  promoParamChange,
} from "@/components/promo/promoNoop";
import { useMemo } from "react";

export function PromoReverseStage() {
  const { categories } = useCatalogCategories();
  const catalog = useMemo(
    () => resolveCatalogSelection(PROMO_CATALOG_SELECTION, categories),
    [categories],
  );
  const totalExpensesEuro = sumForwardExtraExpenses(PROMO_EXPENSES);

  const calc = useMemo(() => {
    const legs = computeReverseBothLegs(
      {
        ...PROMO_REVERSE_PARAMS,
        term: Number(PROMO_REVERSE_PARAMS.term),
      },
      totalExpensesEuro,
      catalog.totalEuro,
      "monthly",
    );
    return {
      catalogLines: catalog.lines,
      totalExpensesEuro,
      ...legs,
    };
  }, [catalog.lines, catalog.totalEuro, totalExpensesEuro]);

  const baselineCalc = useMemo(() => {
    const legs = computeReverseBothLegs(
      {
        ...PROMO_REVERSE_PARAMS,
        financingSupportEuro: 0,
        term: Number(PROMO_REVERSE_PARAMS.term),
      },
      totalExpensesEuro,
      catalog.totalEuro,
      "monthly",
    );
    return {
      catalogLines: catalog.lines,
      totalExpensesEuro,
      ...legs,
    };
  }, [catalog.lines, catalog.totalEuro, totalExpensesEuro]);

  return (
    <ReverseCalculatorLayout
      paymentFrequency="monthly"
      onPaymentFrequencyChange={promoNoop}
      pdfCurrency="EUR"
      setPdfCurrency={promoNoop}
      params={PROMO_REVERSE_PARAMS}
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
    />
  );
}
