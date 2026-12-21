import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/lib/types";

export async function getCurrentProfile() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { supabase, user: null, profile: null };
  }

  const { data } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  return { supabase, user, profile: (data as Profile | null) ?? null };
}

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

export async function requireAdmin() {
  const ctx = await requireUser();

  if (ctx.profile.role !== "admin") {
    redirect("/dashboard");
  }

  return ctx;
}
