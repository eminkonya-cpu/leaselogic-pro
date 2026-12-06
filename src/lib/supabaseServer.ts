import "server-only";

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { checkAuthorizedAccess, type AccessCheckResult } from "@/lib/authorizedAccess";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabasePublishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

export const isSupabaseConfiguredOnServer = Boolean(
  supabaseUrl && supabasePublishableKey,
);

/** Server Component / Server Function icin Supabase istemcisi (oturum cerezden). */
export async function createSupabaseServerClient() {
  // cookies() her zaman once cagrilir: sayfa asla statik (herkese ayni)
  // uretilmez, her istekte oturuma gore render edilir.
  const cookieStore = await cookies();

  if (!isSupabaseConfiguredOnServer) {
    return null;
  }

  return createServerClient(supabaseUrl!, supabasePublishableKey!, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // Server Component icinden cerez yazilamaz; yenilemeyi proxy yapar.
        }
      },
    },
  });
}

export type ServerAccess =
  | { status: "not_configured" }
  | { status: "signed_out" }
  | ({ status: "checked" } & AccessCheckResult);

/**
 * Istegin oturumunu sunucuda dogrular (JWT imzasi getClaims ile) ve
 * authorized_users tablosundan yetkiyi okur.
 */
export async function getServerAccess(): Promise<ServerAccess> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { status: "not_configured" };
  }

  const { data, error } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (error || !claims?.sub) {
    return { status: "signed_out" };
  }

  const email = typeof claims.email === "string" ? claims.email : null;
  const access = await checkAuthorizedAccess(supabase, email);
  return { status: "checked", ...access };
}
