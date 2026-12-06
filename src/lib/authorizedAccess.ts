import type { SupabaseClient } from "@supabase/supabase-js";

export type AccessCheckResult =
  | {
      allowed: true;
      email: string;
      canEditCatalog: boolean;
    }
  | {
      allowed: false;
      reason: string;
      transient?: boolean;
    };

export const ACCESS_DENIED_MESSAGES = {
  missingEmail: "Bu hesabin e-posta bilgisi eksik gorunuyor.",
  tableError:
    "Yetki tablosu okunamadi. Once `SUPABASE_SETUP.md` icindeki SQL adimini tamamla.",
  notListed:
    "Bu e-posta yetki listesinde yok. Supabase > Table Editor > authorized_users tablosuna ekleyin (is_active = true). Detay: SUPABASE_SETUP.md",
  inactive:
    "Bu hesap pasif. Supabase > authorized_users tablosunda is_active alanini true yapin.",
} as const;

/**
 * authorized_users tablosunda aktif kayit var mi? Hem tarayicida (giris formu)
 * hem sunucuda (sayfa korumasi) ayni kural kullanilir.
 */
export async function checkAuthorizedAccess(
  supabase: SupabaseClient,
  rawEmail: string | null | undefined,
): Promise<AccessCheckResult> {
  const email = rawEmail?.trim().toLowerCase();

  if (!email) {
    return { allowed: false, reason: ACCESS_DENIED_MESSAGES.missingEmail };
  }

  const { data, error } = await supabase
    .from("authorized_users")
    .select("is_active, can_edit_catalog")
    .ilike("email", email)
    .maybeSingle();

  if (error) {
    return {
      allowed: false,
      transient: true,
      reason: ACCESS_DENIED_MESSAGES.tableError,
    };
  }

  if (!data) {
    return { allowed: false, reason: ACCESS_DENIED_MESSAGES.notListed };
  }

  if (!data.is_active) {
    return { allowed: false, reason: ACCESS_DENIED_MESSAGES.inactive };
  }

  return {
    allowed: true,
    email,
    canEditCatalog: Boolean(data.can_edit_catalog),
  };
}
