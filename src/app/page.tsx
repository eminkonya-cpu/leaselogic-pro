import { redirect } from "next/navigation";
import { getServerAccess } from "@/lib/supabaseServer";
import { HomeClient } from "./HomeClient";

export default async function Page() {
  const access = await getServerAccess();

  if (access.status !== "checked") {
    redirect("/login");
  }

  if (!access.allowed) {
    redirect(access.transient ? "/login?hata=tablo" : "/login?hata=yetki");
  }

  return (
    <HomeClient
      userEmail={access.email}
      canEditCatalog={access.canEditCatalog}
    />
  );
}
