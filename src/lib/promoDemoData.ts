import type { CatalogSelection } from "@/lib/catalogPrices";
import type { ForwardTabId } from "@/lib/forwardDisplayMetrics";
import {
  computeLeasingPaymentPlan,
  defaultBalloons,
  defaultMonthModes,
} from "@/lib/leasingPaymentPlan";

export const PROMO_FIRMA = "Demo Lojistik A.Ş.";
export const PROMO_MAKINE = "MT 1840";

export const PROMO_CATALOG_SELECTION: CatalogSelection = {
  attachment: ["acilir-kova"],
  maintenance: ["h500"],
  equipment: ["kamera"],
  other: [],
};

export const PROMO_EXPENSES = {
  kasko1: 1300,
  kasko2: 900,
  kasko3: 0,
  kasko4: 0,
  leasingCost: 500,
  importCost: 350,
};

export const PROMO_FORWARD_PARAMS = {
  euroRate: 50,
  dollarRate: 46,
  downPaymentEuro: 20_000,
  financingSupportEuro: 3_000,
  euroInterest: 6.8,
  tlInterest: 42,
  machinePriceEuro: 100_000,
  term: 36,
  firma: PROMO_FIRMA,
  makine: PROMO_MAKINE,
};

export const PROMO_REVERSE_PARAMS = {
  firma: PROMO_FIRMA,
  makine: PROMO_MAKINE,
  allInTotalEuro: 118_000,
  euroRate: 50,
  downPaymentEuro: 20_000,
  financingSupportEuro: 3_000,
  euroInterest: 6.8,
  tlInterest: 42,
  term: 36,
};

export const PROMO_FORWARD_TABS: ForwardTabId[] = ["plain", "allin", "advantage"];

export function buildPromoGraceBalloonPlan() {
  const termMonths = 24;
  const monthModes = defaultMonthModes(termMonths);
  const balloons = defaultBalloons(termMonths);
  balloons[11] = 15_000;
  balloons[23] = 20_000;

  const result = computeLeasingPaymentPlan({
    machinePrice: 100_000,
    downPayment: 20_000,
    annualNominalRatePct: 8.5,
    termMonths,
    startDate: "2026-04-01",
    currency: "EUR",
    financingSupport: 3_000,
    fileFee: 450,
    totalInsurance: 2_800,
    importCost: 350,
    attachmentCost: 4_500,
    monthModes,
    balloons,
  });

  return { result, termMonths, monthModes, balloons };
}
