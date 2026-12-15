/**
 * Client and server environment validation helpers for GameVault 2.0.
 *
 * Security rules:
 * - Only `NEXT_PUBLIC_*` variables may be read on the client.
 * - Server-only secrets (`SUPABASE_SERVICE_ROLE_KEY`, `RAZORPAY_*`, `GEMINI_API_KEY`)
 *   must NEVER be prefixed with `NEXT_PUBLIC_` or accessed in client bundles.
 */

export interface PublicEnv {
  NEXT_PUBLIC_SUPABASE_URL: string;
  NEXT_PUBLIC_SUPABASE_ANON_KEY: string;
}

export interface ServerEnv extends PublicEnv {
  SUPABASE_SERVICE_ROLE_KEY: string;
  RAZORPAY_KEY_ID: string;
  RAZORPAY_KEY_SECRET: string;
  RAZORPAY_WEBHOOK_SECRET: string;
  GEMINI_API_KEY: string;
}

function readRequiredEnv(name: string, value: string | undefined): string {
  if (!value || value.trim().length === 0) {
    throw new Error(
      `Missing required environment variable: ${name}. Check next-app/.env.example.`
    );
  }
  return value.trim();
}

/**
 * Returns whether the minimum public Supabase configuration is present.
 * Useful during Sprint 1 static builds or local previews without a live DB.
 */
export function hasPublicSupabaseEnv(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

  if (!url || !anonKey) {
    return false;
  }

  try {
    const parsed = new URL(url);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

/**
 * Reads and validates public environment variables safe for client & server use.
 */
export function getPublicEnv(): PublicEnv {
  return {
    NEXT_PUBLIC_SUPABASE_URL: readRequiredEnv(
      "NEXT_PUBLIC_SUPABASE_URL",
      process.env.NEXT_PUBLIC_SUPABASE_URL
    ),
    NEXT_PUBLIC_SUPABASE_ANON_KEY: readRequiredEnv(
      "NEXT_PUBLIC_SUPABASE_ANON_KEY",
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    ),
  };
}

/**
 * Reads and validates server-only environment variables.
 * Throws immediately if invoked in a browser/client context.
 */
export function getServerEnv(): ServerEnv {
  if (typeof window !== "undefined") {
    throw new Error(
      "Security violation: getServerEnv() cannot be called from client-side code."
    );
  }

  return {
    ...getPublicEnv(),
    SUPABASE_SERVICE_ROLE_KEY: readRequiredEnv(
      "SUPABASE_SERVICE_ROLE_KEY",
      process.env.SUPABASE_SERVICE_ROLE_KEY
    ),
    RAZORPAY_KEY_ID: readRequiredEnv(
      "RAZORPAY_KEY_ID",
      process.env.RAZORPAY_KEY_ID
    ),
    RAZORPAY_KEY_SECRET: readRequiredEnv(
      "RAZORPAY_KEY_SECRET",
      process.env.RAZORPAY_KEY_SECRET
    ),
    RAZORPAY_WEBHOOK_SECRET: readRequiredEnv(
      "RAZORPAY_WEBHOOK_SECRET",
      process.env.RAZORPAY_WEBHOOK_SECRET
    ),
    GEMINI_API_KEY: readRequiredEnv(
      "GEMINI_API_KEY",
      process.env.GEMINI_API_KEY
    ),
  };
}
