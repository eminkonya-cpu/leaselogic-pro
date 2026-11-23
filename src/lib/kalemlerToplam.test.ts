import { describe, expect, it } from "vitest";
import {
  stitchMaliyetDisplaySections,
  sumKalemlerToplam,
  sumStitchKalemlerToplam,
} from "@/lib/kalemlerToplam";

describe("sumKalemlerToplam", () => {
  it("sums absolute item amounts and skips financing support", () => {
    expect(
      sumKalemlerToplam([
        { label: "Kasko", value: 3090 },
        { label: "Masraflar", value: 1600 },
        { label: "Vade farkı", value: 6226.58 },
        { label: "Katkı payı", value: 10916.58 },
        { label: "İthalat", value: 2100 },
        { label: "Finansman desteği", value: -5000 },
      ]),
    ).toBeCloseTo(13016.58, 2);
  });

  it("uses valueEuro when value is absent", () => {
    expect(
      sumKalemlerToplam([
        { label: "Ataşman: Kova", valueEuro: 3000 },
        { label: "Finansman maliyeti (vade farkı)", valueEuro: 500 },
        { label: "Finansman desteği", valueEuro: -2000 },
      ]),
    ).toBe(3500);
  });
});

describe("sumStitchKalemlerToplam", () => {
  it("skips base machine, support and subtotal on reverse stitch", () => {
    expect(
      sumStitchKalemlerToplam([
        { label: "Müşteri toplam ödemesi", value: 130000, tone: "emphasis" },
        { label: "Kasko", value: -3090, tone: "negative" },
        { label: "Vade farkı", value: -6226.58, tone: "negative" },
        { label: "Katkı payı", value: -9316.58, tone: "midtotal" },
        { label: "Finansman desteği", value: 5000, tone: "positive" },
        { label: "Bulunan makine bedeli (KDV hariç)", value: 119083, tone: "subtotal" },
      ]),
    ).toBeCloseTo(9316.58, 2);
  });

  it("skips first machine row on forward stitch", () => {
    expect(
      sumStitchKalemlerToplam([
        { label: "Makine bedeli", value: 100000 },
        { label: "Kasko", value: 3090, tone: "positive" },
        { label: "Finansman maliyeti (vade farkı)", value: 500 },
        { label: "Finansman desteği", value: -2000, tone: "negative" },
        { label: "Fabrika desteği", value: -1000, tone: "negative" },
        { label: "MAATS desteği", value: -500, tone: "negative" },
        { label: "Toplam", value: 101590, tone: "subtotal" },
      ]),
    ).toBe(3590);
  });
});

describe("stitchMaliyetDisplaySections", () => {
  it("puts Fabrika/MAATS after kalemler toplamı on reverse", () => {
    const { items, kalemlerToplam, support } = stitchMaliyetDisplaySections([
      { label: "Müşteri toplam ödemesi", value: 135500, tone: "emphasis" },
      { label: "Kasko", value: -3252, tone: "negative" },
      { label: "Masraflar", value: -1600, tone: "negative" },
      { label: "Vade farkı", value: -6257.71, tone: "negative" },
      { label: "Katkı payı", value: -11109.71, tone: "midtotal" },
      { label: "İthalat", value: -2100, tone: "negative" },
      { label: "Fabrika desteği", value: 3000, tone: "positive" },
      { label: "Bulunan makine bedeli (destekli)", value: 125290.29, tone: "subtotal" },
    ]);
    expect(items.map((r) => r.label)).toEqual([
      "Müşteri toplam ödemesi",
      "Kasko",
      "Masraflar",
      "Vade farkı",
      "Katkı payı",
      "İthalat",
    ]);
    expect(kalemlerToplam).toBeCloseTo(13209.71, 2);
    expect(support.map((r) => r.label)).toEqual(["Fabrika desteği"]);
  });

  it("puts Fabrika/MAATS after kalemler on forward", () => {
    const { items, kalemlerToplam, support } = stitchMaliyetDisplaySections([
      { label: "Makine bedeli", value: 100000 },
      { label: "Kasko", value: 3090, tone: "positive" },
      { label: "Finansman maliyeti (vade farkı)", value: 500 },
      { label: "Fabrika desteği", value: -2000, tone: "negative" },
      { label: "MAATS desteği", value: -1000, tone: "negative" },
      { label: "Toplam", value: 100590, tone: "subtotal" },
    ]);
    expect(items.at(-1)?.label).toBe("Finansman maliyeti (vade farkı)");
    expect(kalemlerToplam).toBe(3590);
    expect(support.map((r) => r.label)).toEqual([
      "Fabrika desteği",
      "MAATS desteği",
    ]);
  });
});
