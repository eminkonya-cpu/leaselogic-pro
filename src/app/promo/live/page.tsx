import { PromoLiveClient } from "@/components/promo/PromoLiveClient";
import { notFound } from "next/navigation";

export const metadata = {
  title: "LeaseLogic Pro — Canlı demo turu",
  robots: { index: false, follow: false },
};

export default async function PromoLivePage({
  searchParams,
}: {
  searchParams: Promise<{ start?: string }>;
}) {
  if (process.env.NEXT_PUBLIC_ENABLE_PROMO_PAGE !== "true") {
    notFound();
  }

  const { start } = await searchParams;
  return <PromoLiveClient start={start} />;
}
