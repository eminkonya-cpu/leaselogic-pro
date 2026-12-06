import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ACCESS_DENIED_MESSAGES } from "@/lib/authorizedAccess";
import { getServerAccess } from "@/lib/supabaseServer";
import { LoginClient } from "./LoginClient";

export const metadata: Metadata = {
  title: "Giriş · LeaseLogic Pro",
};

const missingConfigMessage =
  "Supabase ayarlari eksik. `.env.local` dosyasinda URL ve publishable key olmali.";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ hata?: string | string[] }>;
}) {
  const access = await getServerAccess();

  if (access.status === "checked" && access.allowed) {
    redirect("/");
  }

  const { hata } = await searchParams;
  const errorCode = Array.isArray(hata) ? hata[0] : hata;

  let initialMessage = "";
  let denied = false;

  if (access.status === "not_configured") {
    initialMessage = missingConfigMessage;
  } else if (access.status === "checked" && !access.allowed) {
    initialMessage = access.reason;
    denied = !access.transient;
  } else if (errorCode === "yetki") {
    initialMessage = ACCESS_DENIED_MESSAGES.notListed;
    denied = true;
  } else if (errorCode === "tablo") {
    initialMessage = ACCESS_DENIED_MESSAGES.tableError;
  }

  return (
    <LoginClient
      configured={access.status !== "not_configured"}
      initialMessage={initialMessage}
      initiallyDenied={denied}
      // Oturum var ama yetki yok: tarayicidaki oturumu temizle.
      signOutOnMount={access.status === "checked" && !access.allowed && !access.transient}
    />
  );
}
