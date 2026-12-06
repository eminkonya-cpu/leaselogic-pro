import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import {
  clearSupabaseAuthStorage,
  isAuthNetworkError,
  isInvalidRefreshTokenError,
  signOutLocally,
} from "@/lib/supabaseAuth";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabasePublishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

export const isSupabaseConfigured = Boolean(
  supabaseUrl && supabasePublishableKey,
);

let browserClient: SupabaseClient | null = null;
let authErrorGuardAttached = false;
let recoveringInvalidRefresh = false;

function recoverInvalidRefreshToken() {
  if (recoveringInvalidRefresh) {
    return;
  }

  recoveringInvalidRefresh = true;
  void signOutLocally(browserClient).finally(() => {
    recoveringInvalidRefresh = false;
  });
}

function attachInvalidRefreshTokenGuard() {
  if (authErrorGuardAttached || typeof window === "undefined") {
    return;
  }

  authErrorGuardAttached = true;

  window.addEventListener("unhandledrejection", (event) => {
    if (isInvalidRefreshTokenError(event.reason)) {
      event.preventDefault();
      recoverInvalidRefreshToken();
      return;
    }
    if (isAuthNetworkError(event.reason)) {
      event.preventDefault();
    }
  });

  const originalConsoleError = console.error.bind(console);
  console.error = (...args: unknown[]) => {
    if (args.some((arg) => isInvalidRefreshTokenError(arg))) {
      recoverInvalidRefreshToken();
      return;
    }
    if (args.some((arg) => isAuthNetworkError(arg))) {
      return;
    }
    originalConsoleError(...args);
  };
}

export function getSupabaseBrowserClient() {
  if (!isSupabaseConfigured) {
    return null;
  }

  attachInvalidRefreshTokenGuard();

  if (!browserClient) {
    // Oturum cerezde tutulur; boylece sunucu (proxy + sayfa) da ayni oturumu
    // dogrulayabilir. Eski localStorage oturumlari bir kez temizlenir.
    clearSupabaseAuthStorage();
    browserClient = createBrowserClient(supabaseUrl!, supabasePublishableKey!);
  }

  return browserClient;
}

export {
  clearAuthHint,
  clearSupabaseAuthStorage,
  hasStoredSupabaseSession,
  isAuthNetworkError,
  isInvalidRefreshTokenError,
  isSessionExpired,
  isStoredSupabaseSessionExpired,
  readAuthHint,
  signOutLocally,
  writeAuthHint,
} from "@/lib/supabaseAuth";
export type { AuthHint } from "@/lib/supabaseAuth";
