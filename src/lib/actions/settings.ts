"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { requireUser } from "@/lib/auth";
import { getDictionary, getLocale } from "@/lib/i18n";
import type { ActionState } from "@/lib/types";
import { asString } from "@/lib/validation";

export async function updateProfileAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const t = getDictionary(await getLocale());
  const { supabase, user } = await requireUser();
  const fullName = asString(formData.get("fullName"));
  const locale = asString(formData.get("locale"));

  if (!fullName) return { ok: false, error: t.auth.nameRequired };
  if (fullName.length > 120) return { ok: false, error: t.validation.tooLong };
  if (locale !== "kk" && locale !== "ru") {
    return { ok: false, error: t.validation.required };
  }

  const { error } = await supabase
    .from("profiles")
    .update({ full_name: fullName, locale })
    .eq("id", user.id);

  if (error) {
    console.error("updateProfileAction", error);
    return { ok: false, error: t.settings.saveError };
  }

  const cookieStore = await cookies();
  cookieStore.set("locale", locale, {
    path: "/",
    maxAge: 31536000,
    sameSite: "lax",
  });

  revalidatePath("/settings");
  revalidatePath("/", "layout");

  return {
    ok: true,
    message: t.settings.profileSaved,
  };
}

export async function updatePasswordAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const t = getDictionary(await getLocale());
  const { supabase } = await requireUser();
  const password = String(formData.get("password") ?? "");
  const confirmPassword = String(formData.get("confirmPassword") ?? "");

  if (password.length < 6) return { ok: false, error: t.auth.passwordMin };
  if (password !== confirmPassword) {
    return { ok: false, error: t.auth.passwordMismatch };
  }

  const { error } = await supabase.auth.updateUser({ password });

  if (error) {
    console.error("updatePasswordAction", error);
    return { ok: false, error: t.auth.genericError };
  }

  return { ok: true, message: t.settings.passwordUpdated };
}
