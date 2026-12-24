"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { roleHome } from "@/lib/auth";
import { getDictionary, getLocale } from "@/lib/i18n";
import { createClient } from "@/lib/supabase/server";
import { safeInternalPath } from "@/lib/security";
import { asString, isEmail } from "@/lib/validation";
import type { ActionState } from "@/lib/types";

async function getOrigin() {
  // Prefer the configured site origin so email links never depend on
  // attacker-controllable request headers (Supabase still enforces its
  // own redirect allow-list as a second layer).
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "");
  if (configured) return configured;

  const store = await headers();
  const host = store.get("x-forwarded-host") ?? store.get("host");
  if (host) {
    const proto = store.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
    return `${proto}://${host}`;
  }

  return "http://localhost:3000";
}

function authError(message: string, t: ReturnType<typeof getDictionary>) {
  const lower = message.toLowerCase();

  if (lower.includes("invalid login")) return t.auth.invalidCredentials;
  if (lower.includes("email not confirmed")) return t.auth.emailNotConfirmed;
  if (lower.includes("already registered") || lower.includes("already exists")) {
    return t.auth.userExists;
  }
  if (lower.includes("password should be") || lower.includes("weak password")) {
    return t.auth.weakPassword;
  }
  if (lower.includes("unable to validate email") || lower.includes("invalid email")) {
    return t.auth.invalidEmail;
  }

  // Never echo raw provider/internal messages back to the client.
  return t.auth.genericError;
}

export async function loginAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const t = getDictionary(await getLocale());
  const email = asString(formData.get("email")).toLowerCase();
  const password = String(formData.get("password") ?? "");
  const next = safeInternalPath(asString(formData.get("next")), "/dashboard");

  if (!email) return { ok: false, error: t.auth.emailRequired };
  if (!isEmail(email)) return { ok: false, error: t.auth.invalidEmail };
  if (!password) return { ok: false, error: t.auth.passwordRequired };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) return { ok: false, error: authError(error.message, t) };

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, is_active")
    .eq("id", data.user.id)
    .maybeSingle();

  if (!profile || !profile.is_active) {
    await supabase.auth.signOut();
    return {
      ok: false,
      error: profile ? t.auth.inactiveAccount : t.auth.genericError,
    };
  }

  redirect(next === "/dashboard" ? roleHome(profile.role) : next);
}

export async function registerAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const t = getDictionary(await getLocale());
  const fullName = asString(formData.get("fullName"));
  const email = asString(formData.get("email")).toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!fullName) return { ok: false, error: t.auth.nameRequired };
  if (!email) return { ok: false, error: t.auth.emailRequired };
  if (!isEmail(email)) return { ok: false, error: t.auth.invalidEmail };
  if (password.length < 6) return { ok: false, error: t.auth.passwordMin };

  const supabase = await createClient();
  const origin = await getOrigin();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName },
      emailRedirectTo: `${origin}/auth/callback?next=/dashboard`,
    },
  });

  if (error) return { ok: false, error: authError(error.message, t) };

  if (data.user && data.user.identities && data.user.identities.length === 0) {
    return { ok: false, error: t.auth.userExists };
  }

  if (data.session) redirect("/dashboard");

  return { ok: true, message: t.auth.checkEmail };
}

export async function forgotPasswordAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const t = getDictionary(await getLocale());
  const email = asString(formData.get("email")).toLowerCase();

  if (!email) return { ok: false, error: t.auth.emailRequired };
  if (!isEmail(email)) return { ok: false, error: t.auth.invalidEmail };

  const supabase = await createClient();
  const origin = await getOrigin();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${origin}/auth/callback?next=/reset-password`,
  });

  if (error) return { ok: false, error: authError(error.message, t) };

  return { ok: true, message: t.auth.resetSent };
}

export async function updatePasswordAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const t = getDictionary(await getLocale());
  const password = String(formData.get("password") ?? "");
  const confirmPassword = String(formData.get("confirmPassword") ?? "");

  if (password.length < 6) return { ok: false, error: t.auth.passwordMin };
  if (password !== confirmPassword) {
    return { ok: false, error: t.auth.passwordMismatch };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password });

  if (error) return { ok: false, error: authError(error.message, t) };

  await supabase.auth.signOut();
  redirect("/login?reset=success");
}

export async function logoutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
