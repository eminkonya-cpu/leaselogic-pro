import type { PrintableCalculationSummaryProps } from "@/components/finance/PrintableCalculationSummary";
import type { PrintableGraceBalloonSummaryProps } from "@/components/finance/PrintableGraceBalloonSummary";
import type { PrintableReverseSummaryProps } from "@/components/finance/PrintableReverseSummary";
import { buildDetailedSummaryReportRows } from "@/lib/calculationSummaryReport";
import { DEFAULT_CATALOG_CATEGORIES, resolveCatalogSelection } from "@/lib/catalogPrices";
import {
  forwardSummaryReportFinancing,
  reverseSummaryReportFinancing,
} from "@/lib/financingSupportReport";
import { getForwardDisplayMetrics } from "@/lib/forwardDisplayMetrics";
import {
  buildGraceBalloonDetailedReportRows,
  formatGraceBalloonPlanTerm,
} from "@/lib/graceBalloonSummaryRows";
import { buildDetailedReverseReportRows } from "@/lib/reverseSummaryReport";
import {
  computeMonthlyForwardCalc,
  sumForwardExtraExpenses,
} from "@/lib/forwardCalculatorCore";
import { computeReverseBothLegs } from "@/lib/reverseFinanceCalc";
import {
  PROMO_CATALOG_SELECTION,
  PROMO_EXPENSES,
  PROMO_FIRMA,
  PROMO_FORWARD_PARAMS,
  PROMO_MAKINE,
  PROMO_REVERSE_PARAMS,
  buildPromoGraceBalloonPlan,
} from "@/lib/promoDemoData";

const catalog = resolveCatalogSelection(
  PROMO_CATALOG_SELECTION,
  DEFAULT_CATALOG_CATEGORIES,
);
const termMonths = Number(PROMO_FORWARD_PARAMS.term) || 36;
const computedRates = Array.from({ length: termMonths }, (_, i) => 50 + i * 0.08);

function forwardCalcs() {
  const base = {
    ...PROMO_FORWARD_PARAMS,
    termMonths,
    catalogTotalEuro: catalog.totalEuro,
    catalogLines: catalog.lines,
    expenses: PROMO_EXPENSES,
    computedRates,
  };
  const calc = computeMonthlyForwardCalc(base);
  const baselineCalc = computeMonthlyForwardCalc({
    ...base,
    financingSupportEuro: 0,
  });
  return { calc, baselineCalc };
}

export function buildPromoCalculationSummaryProps(): PrintableCalculationSummaryProps {
  const { calc, baselineCalc } = forwardCalcs();
  const activeTab = "allin" as const;
  const display = getForwardDisplayMetrics(activeTab, calc, PROMO_FORWARD_PARAMS);
  const financing = forwardSummaryReportFinancing({
    financingSupportEuro: PROMO_FORWARD_PARAMS.financingSupportEuro,
    activeTab,
    baselineCalc,
    params: {
      downPaymentEuro: PROMO_FORWARD_PARAMS.downPaymentEuro,
      euroRate: PROMO_FORWARD_PARAMS.euroRate,
      euroInterest: PROMO_FORWARD_PARAMS.euroInterest,
      tlInterest: PROMO_FORWARD_PARAMS.tlInterest,
      term: termMonths,
    },
    display,
    currencyIsTry: false,
  });
  const rows = buildDetailedSummaryReportRows({
    catalogLines: calc.catalogLines,
    expenses: PROMO_EXPENSES,
    includeExpenses: display.includeExpenses,
    vadeFarkiEuro: financing.vadeFarkiDisplay,
    financingSupport: financing.financingSupportDisplay,
  });
  return {
    firma: PROMO_FIRMA,
    makine: PROMO_MAKINE,
    tabLabel: "Her Şey Dahil",
    activeTab,
    machinePriceEuro: PROMO_FORWARD_PARAMS.machinePriceEuro,
    machinePriceLabel: "Makine bedeli",
    downPaymentEuro: PROMO_FORWARD_PARAMS.downPaymentEuro,
    term: termMonths,
    termUnit: "month",
    euroInterest: PROMO_FORWARD_PARAMS.euroInterest,
    tlInterest: PROMO_FORWARD_PARAMS.tlInterest,
    euroRate: PROMO_FORWARD_PARAMS.euroRate,
    rows,
    financingSupportDisplay: financing.financingSupportDisplay,
    supportCompare: financing.compare,
    primaryTotalLabel: financing.compare
      ? "Müşteri toplam ödemesi (destekli)"
      : undefined,
    totalEuro: display.totalEuro,
    totalTl: display.totalTl,
    monthlyInstallmentEuro: display.monthlyEuro,
    monthlyInstallmentTl: display.monthlyTl,
    installmentLabel: "Aylık Taksit:",
    currency: "EUR",
  };
}

export function buildPromoReverseSummaryProps(): PrintableReverseSummaryProps {
  const totalExpensesEuro = sumForwardExtraExpenses(PROMO_EXPENSES);
  const calc = computeReverseBothLegs(
    { ...PROMO_REVERSE_PARAMS, term: Number(PROMO_REVERSE_PARAMS.term) },
    totalExpensesEuro,
    catalog.totalEuro,
    "monthly",
  );
  const baselineCalc = computeReverseBothLegs(
    {
      ...PROMO_REVERSE_PARAMS,
      financingSupportEuro: 0,
      term: Number(PROMO_REVERSE_PARAMS.term),
    },
    totalExpensesEuro,
    catalog.totalEuro,
    "monthly",
  );
  const leg = calc.euro;
  const baselineLeg = baselineCalc.euro;
  const financing = reverseSummaryReportFinancing({
    financingSupportEuro: PROMO_REVERSE_PARAMS.financingSupportEuro ?? 0,
    baselineLeg,
    leg,
    currencyIsTry: false,
    euroRate: PROMO_REVERSE_PARAMS.euroRate,
  });
  return {
    firma: PROMO_FIRMA,
    makine: PROMO_MAKINE,
    frequencyLabel: "Aylık",
    currency: "EUR",
    currencySymbol: "€",
    allInTotal: PROMO_REVERSE_PARAMS.allInTotalEuro,
    downPayment: PROMO_REVERSE_PARAMS.downPaymentEuro,
    term: Number(PROMO_REVERSE_PARAMS.term),
    termUnit: "month",
    planInterest: PROMO_REVERSE_PARAMS.euroInterest,
    euroRate: PROMO_REVERSE_PARAMS.euroRate,
    interestDiff: financing.interestDiffDisplay,
    displayNetMachine: leg.displayNetMachine,
    detailRows: buildDetailedReverseReportRows({
      catalogLines: catalog.lines,
      expenses: PROMO_EXPENSES,
      interestDiff: financing.interestDiffDisplay,
      catalogAmount: (line) => line.priceEuro,
      expenseAmount: (v) => v,
    }),
    totalPayment: leg.total,
    installment: leg.installment,
    installmentLabel: "Aylık Taksit:",
    financingSupportDisplay: financing.financingSupportDisplay,
    supportCompare: financing.compare,
    netMachineTotalLabel: financing.compare
      ? "Net makine bedeli (destekli)"
      : undefined,
  };
}

export function buildPromoGraceBalloonSummaryProps(): PrintableGraceBalloonSummaryProps {
  const { result, termMonths: term } = buildPromoGraceBalloonPlan();
  const summary = result.summary;
  const extras = {
    fileFee: 450,
    totalInsurance: 2800,
    importCost: 350,
    attachmentCost: 4500,
  };
  const financingSupport = 3000;
  const displayFinanceInterest = summary.totalFinanceInterest;
  const planTermLabel = formatGraceBalloonPlanTerm({
    termMonths: term,
    graceMonthCount: 3,
    payingMonthCount: summary.payingMonthCount,
  });
  return {
    direction: "forward",
    firma: PROMO_FIRMA,
    makine: PROMO_MAKINE,
    currencySymbol: "€",
    machinePrice: 100_000,
    downPayment: 20_000,
    financingSupport,
    annualRatePct: 8.5,
    termMonths: term,
    startDate: "01.04.2026",
    totalBalloon: summary.totalBalloon,
    payingMonthCount: summary.payingMonthCount,
    planTermLabel,
    monthlyInstallment: summary.equalNormalInstallment,
    financeInterest: displayFinanceInterest,
    customerTotalPayment: summary.customerTotalPayment,
    detailRows: buildGraceBalloonDetailedReportRows({
      extras,
      displayFinanceInterest,
    }),
    primaryTotal: summary.customerTotalPayment,
    primaryTotalLabel: "Müşteri toplam ödemesi (destekli)",
    compareSectionTitle:
      "Finansman desteği — müşteri toplam ödemesi karşılaştırması",
    compareSupportedLabel: "Müşteri toplam ödemesi (destekli)",
  };
}
