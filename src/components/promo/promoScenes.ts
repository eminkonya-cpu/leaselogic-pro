import type { ForwardTabId } from "@/lib/forwardDisplayMetrics";

export type PromoAppMode = "forward" | "reverse" | "paymentPlan" | "reports" | "none";

export type PromoScene = {
  id: string;
  durationSec: number;
  headline: string;
  subline: string;
  mode: PromoAppMode;
  forwardTab?: ForwardTabId;
};

/** Toplam 180 saniye (3 dk) */
export const PROMO_SCENES: PromoScene[] = [
  {
    id: "intro",
    durationSec: 14,
    headline: "LeaseLogic Pro",
    subline: "Kurumsal makine finansmanı — maliyet analizi ve karar desteği",
    mode: "none",
  },
  {
    id: "forward-plain",
    durationSec: 28,
    headline: "İleri hesaplama",
    subline: "Makine bedeli, peşinat ve vade ile müşteri toplamını görün",
    mode: "forward",
    forwardTab: "plain",
  },
  {
    id: "forward-allin",
    durationSec: 22,
    headline: "Her Şey Dahil",
    subline: "Katalog, kasko ve ek maliyetler tek senaryoda",
    mode: "forward",
    forwardTab: "allin",
  },
  {
    id: "forward-advantage",
    durationSec: 16,
    headline: "Kur avantajı",
    subline: "Euro / TL karşılaştırması ve projeksiyon",
    mode: "forward",
    forwardTab: "advantage",
  },
  {
    id: "reverse",
    durationSec: 30,
    headline: "Geri hesaplama",
    subline: "Hedef müşteri ödemesinden net makine bedeline",
    mode: "reverse",
  },
  {
    id: "balloon",
    durationSec: 32,
    headline: "3 ay ödemesiz & balon",
    subline: "Ödemesiz dönem, balon taksitler ve ödeme planı",
    mode: "paymentPlan",
  },
  {
    id: "reports",
    durationSec: 26,
    headline: "Yönetim özeti raporları",
    subline: "PDF / yazdır — kurumsal rapor formatı",
    mode: "reports",
  },
  {
    id: "outro",
    durationSec: 12,
    headline: "Tek platform, net karar",
    subline: "Hesaplamalar bilgilendirme amaçlıdır · logic-pro.vercel.app",
    mode: "none",
  },
];

export const PROMO_TOTAL_SEC = PROMO_SCENES.reduce(
  (sum, scene) => sum + scene.durationSec,
  0,
);
