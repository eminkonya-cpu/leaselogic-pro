import { PromoVideoPlayer } from "@/components/promo/PromoVideoPlayer";
import { notFound } from "next/navigation";

export const metadata = {
  title: "LeaseLogic Pro — Kurumsal tanıtım",
  robots: { index: false, follow: false },
};

export default function PromoPage() {
  if (process.env.NEXT_PUBLIC_ENABLE_PROMO_PAGE !== "true") {
    notFound();
  }

  return <PromoVideoPlayer />;
}
