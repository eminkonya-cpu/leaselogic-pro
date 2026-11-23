import { isFinancingSupportLabel } from "@/lib/supportSplit";

export {
  FACTORY_SUPPORT_LABEL,
  FINANCING_SUPPORT_LABEL,
  MAATS_SUPPORT_LABEL,
  isFinancingSupportLabel,
} from "@/lib/supportSplit";
export const KATKI_PAYI_LABEL = "Katkı payı";
export const KATKI_PAYI_NOTE = "(kasko + masraf + vade farkı)";

export function isKatkiPayiLabel(label: string): boolean {
  return label.trim() === KATKI_PAYI_LABEL;
}

/** Destek ve ara toplam hariç kalemlerin mutlak toplamı (geri özetle aynı kural). */
export function sumKalemlerToplam(
  rows: { label: string; value?: number; valueEuro?: number }[],
): number {
  let sum = 0;
  for (const row of rows) {
    if (isFinancingSupportLabel(row.label)) continue;
    if (isKatkiPayiLabel(row.label)) continue;
    const v = Number(row.valueEuro ?? row.value ?? 0);
    if (!Number.isFinite(v)) continue;
    sum += Math.abs(v);
  }
  return sum;
}

/** Ekran özeti: baz makine/hedef, destek ve ara toplam satırları hariç. */
export function sumStitchKalemlerToplam(
  rows: { label: string; value: number; tone?: string }[],
): number {
  return sumKalemlerToplam(
    rows.filter((row, index) => {
      if (row.tone === "subtotal") return false;
      if (row.tone === "midtotal") return false;
      if (row.tone === "emphasis") return false;
      if (index === 0 && row.tone !== "negative" && row.tone !== "positive") {
        return false;
      }
      return true;
    }),
  );
}

/** Destek satırlarını kalemlerin sonuna ayırır; toplam destegi içermez. */
export function splitSupportRows<T extends { label: string }>(
  rows: T[],
): { items: T[]; support: T[] } {
  const items: T[] = [];
  const support: T[] = [];
  for (const row of rows) {
    if (isFinancingSupportLabel(row.label)) support.push(row);
    else items.push(row);
  }
  return { items, support };
}

/** Ekran maliyet özeti sırası: kalemler → kalemler toplamı → Fabrika/MAATS. */
export function stitchMaliyetDisplaySections<
  T extends { label: string; value: number; tone?: string },
>(rows: T[]): { items: T[]; kalemlerToplam: number; support: T[] } {
  const lineRows = rows.filter((row) => row.tone !== "subtotal");
  const { items, support } = splitSupportRows(lineRows);
  return {
    items,
    kalemlerToplam: sumStitchKalemlerToplam(rows),
    support,
  };
}
