import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getSessionClaims } from "@/lib/supabase/session";
import type { Profile, UserRole } from "@/lib/types";

export function roleHome(role: UserRole) {
  return role === "employee" ? "/kanban" : "/dashboard";
}

export const getCurrentProfile = cache(async () => {
  const supabase = await createClient();
  const claims = await getSessionClaims(supabase);

  if (!claims) {
    return { supabase, user: null, profile: null };
  }

  const user = { id: claims.sub, email: claims.email };
  const { data } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  return { supabase, user, profile: (data as Profile | null) ?? null };
});

export async function requireUser() {
  const ctx = await getCurrentProfile();

  if (!ctx.user) {
    redirect("/login");
  }

  if (!ctx.profile || !ctx.profile.is_active) {
    await ctx.supabase.auth.signOut();
    redirect("/login?error=inactive");
  }

  return { supabase: ctx.supabase, user: ctx.user, profile: ctx.profile };
}

export async function requireManager(redirectTo = "/kanban") {
  const ctx = await requireUser();

  if (ctx.profile.role === "employee") {
    redirect(redirectTo);
  }

  return ctx;
}

export async function requireAdmin() {
  const ctx = await requireUser();

  if (ctx.profile.role !== "admin") {
    redirect(roleHome(ctx.profile.role));
  }

  return ctx;
}
