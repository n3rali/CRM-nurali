"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { getDictionary, getLocale } from "@/lib/i18n";
import type { ActionState, UserRole } from "@/lib/types";
import { asString, isValidUuid } from "@/lib/validation";

const ROLES: UserRole[] = ["admin", "manager", "employee"];

export async function updateUserRoleAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const t = getDictionary(await getLocale());
  const { supabase, user } = await requireAdmin();
  const userId = asString(formData.get("userId"));
  const role = asString(formData.get("role")) as UserRole;

  if (!isValidUuid(userId) || !ROLES.includes(role)) {
    return { ok: false, error: t.admin.actionError };
  }

  const { data: target } = await supabase
    .from("profiles")
    .select("id, role")
    .eq("id", userId)
    .maybeSingle();

  if (!target) return { ok: false, error: t.admin.actionError };

  if (target.id === user.id && role !== "admin") {
    return { ok: false, error: t.admin.selfDemoteError };
  }

  if (target.role === "admin" && role !== "admin") {
    const { count, error: countError } = await supabase
      .from("profiles")
      .select("id", { count: "exact", head: true })
      .eq("role", "admin")
      .eq("is_active", true);

    if (countError) {
      console.error("updateUserRoleAction count", countError);
      return { ok: false, error: t.admin.actionError };
    }
    if ((count ?? 0) <= 1) {
      return { ok: false, error: t.admin.lastAdminError };
    }
  }

  const { error } = await supabase
    .from("profiles")
    .update({ role })
    .eq("id", userId);

  if (error) {
    if (error.message.includes("LAST_ADMIN_REQUIRED")) {
      return { ok: false, error: t.admin.lastAdminError };
    }
    console.error("updateUserRoleAction", error);
    return { ok: false, error: t.admin.actionError };
  }

  revalidatePath("/admin/users");
  return { ok: true, message: t.admin.roleUpdated };
}

export async function toggleUserActiveAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const t = getDictionary(await getLocale());
  const { supabase, user } = await requireAdmin();
  const userId = asString(formData.get("userId"));
  const isActive = asString(formData.get("isActive")) === "true";

  if (!isValidUuid(userId)) {
    return { ok: false, error: t.admin.actionError };
  }

  const { data: target } = await supabase
    .from("profiles")
    .select("id, role, is_active")
    .eq("id", userId)
    .maybeSingle();

  if (!target) return { ok: false, error: t.admin.actionError };

  if (target.id === user.id && !isActive) {
    return { ok: false, error: t.admin.selfDeactivateError };
  }

  if (!isActive && target.role === "admin") {
    const { count, error: countError } = await supabase
      .from("profiles")
      .select("id", { count: "exact", head: true })
      .eq("role", "admin")
      .eq("is_active", true);

    if (countError) {
      console.error("toggleUserActiveAction count", countError);
      return { ok: false, error: t.admin.actionError };
    }
    if ((count ?? 0) <= 1) {
      return { ok: false, error: t.admin.lastAdminError };
    }
  }

  const { error } = await supabase
    .from("profiles")
    .update({ is_active: isActive })
    .eq("id", userId);

  if (error) {
    if (error.message.includes("LAST_ADMIN_REQUIRED")) {
      return { ok: false, error: t.admin.lastAdminError };
    }
    console.error("toggleUserActiveAction", error);
    return { ok: false, error: t.admin.actionError };
  }

  revalidatePath("/admin/users");
  return { ok: true, message: t.admin.statusUpdated };
}
