import type { SupabaseClient } from "@supabase/supabase-js";
import { getSupabaseEnv } from "./config";

type Jwks = NonNullable<
  NonNullable<Parameters<SupabaseClient["auth"]["getClaims"]>[1]>["jwks"]
>;

const JWKS_TTL_MS = 10 * 60 * 1000;
let cached: { value: Jwks; expiresAt: number } | null = null;
let pending: Promise<Jwks> | null = null;

async function getJwks(): Promise<Jwks> {
  if (cached && cached.expiresAt > Date.now()) {
    return cached.value;
  }
  if (!pending) {
    const { url, key } = getSupabaseEnv();
    pending = fetch(`${url}/auth/v1/.well-known/jwks.json`, {
      headers: { apikey: key },
      cache: "no-store",
    })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error(`JWKS request failed (${response.status})`);
        }
        const value = (await response.json()) as Jwks;
        if (!value.keys?.length) {
          throw new Error("JWKS response has no keys");
        }
        cached = { value, expiresAt: Date.now() + JWKS_TTL_MS };
        return value;
      })
      .finally(() => {
        pending = null;
      });
  }
  return pending;
}

export interface SessionClaims {
  sub: string;
  email: string;
}

export async function getSessionClaims(
  supabase: SupabaseClient,
): Promise<SessionClaims | null> {
  try {
    const jwks = await getJwks();
    const { data, error } = await supabase.auth.getClaims(undefined, { jwks });
    if (!error && data?.claims.sub) {
      return {
        sub: data.claims.sub,
        email: data.claims.email ?? "",
      };
    }
  } catch {
    // Fall back to the Auth server if local verification is unavailable.
  }

  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) {
    return null;
  }
  return { sub: data.user.id, email: data.user.email ?? "" };
}
