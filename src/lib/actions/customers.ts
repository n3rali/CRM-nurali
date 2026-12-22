"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getDictionary, getLocale } from "@/lib/i18n";
import { ACTIVE_DEAL_STATUSES, CUSTOMER_TYPES, INTERACTION_TYPES } from "@/lib/types";
import type { ActionState, CustomerType, InteractionType } from "@/lib/types";
import { asString, isEmail, isValidUuid } from "@/lib/validation";

function parseCustomerForm(formData: FormData) {
  const fullName = asString(formData.get("fullName"));
  const email = asString(formData.get("email")).toLowerCase();
  const phone = asString(formData.get("phone"));
  const type = asString(formData.get("type")) as CustomerType;
  const notes = asString(formData.get("notes"));
  return { fullName, email, phone, type, notes };
}

export async function createCustomerAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const t = getDictionary(await getLocale());
  const { supabase, user, profile } = await requireUser();
  const { fullName, email, phone, type, notes } = parseCustomerForm(formData);

  if (profile.role === "employee") return { ok: false, error: t.common.noPermission };
  if (!fullName) return { ok: false, error: t.validation.required };
  if (fullName.length > 200) return { ok: false, error: t.validation.nameLength };
  if (email && !isEmail(email)) return { ok: false, error: t.validation.invalidEmail };
  if (phone.length > 50 || notes.length > 2000) {
    return { ok: false, error: t.validation.tooLong };
  }
  if (!CUSTOMER_TYPES.includes(type)) {
    return { ok: false, error: t.validation.required };
  }

  const { error } = await supabase.from("customers").insert({
    full_name: fullName,
    email: email || null,
    phone: phone || null,
    type,
    notes: notes || null,
    created_by: user.id,
  });

  if (error) {
    console.error("createCustomerAction", error);
    return { ok: false, error: t.common.error };
  }

  revalidatePath("/customers");
  revalidatePath("/dashboard");
  revalidatePath("/analytics");
  redirect("/customers");
}

export async function updateCustomerAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const t = getDictionary(await getLocale());
  const { supabase, profile } = await requireUser();
  const id = asString(formData.get("id"));
  const { fullName, email, phone, type, notes } = parseCustomerForm(formData);

  if (profile.role === "employee") return { ok: false, error: t.common.noPermission };
  if (!isValidUuid(id)) return { ok: false, error: t.validation.invalidId };
  if (!fullName) return { ok: false, error: t.validation.required };
  if (fullName.length > 200) return { ok: false, error: t.validation.nameLength };
  if (email && !isEmail(email)) return { ok: false, error: t.validation.invalidEmail };
  if (phone.length > 50 || notes.length > 2000) {
    return { ok: false, error: t.validation.tooLong };
  }
  if (!CUSTOMER_TYPES.includes(type)) {
    return { ok: false, error: t.validation.required };
  }

  const { error } = await supabase
    .from("customers")
    .update({
      full_name: fullName,
      email: email || null,
      phone: phone || null,
      type,
      notes: notes || null,
    })
    .eq("id", id)
    .is("deleted_at", null);

  if (error) {
    console.error("updateCustomerAction", error);
    return { ok: false, error: t.common.error };
  }

  revalidatePath("/customers");
  revalidatePath(`/customers/${id}`);
  redirect(`/customers/${id}`);
}

export async function deleteCustomerAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const t = getDictionary(await getLocale());
  const { supabase, profile } = await requireUser();
  const id = asString(formData.get("id"));

  if (!isValidUuid(id)) return { ok: false, error: t.validation.invalidId };
  if (profile.role !== "admin") return { ok: false, error: t.common.noPermission };

  const { count, error: countError } = await supabase
    .from("deals")
    .select("id", { count: "exact", head: true })
    .eq("customer_id", id)
    .in("status", ACTIVE_DEAL_STATUSES);

  if (countError) {
    console.error("deleteCustomerAction count", countError);
    return { ok: false, error: t.common.error };
  }

  if ((count ?? 0) > 0) {
    return { ok: false, error: t.customers.deleteBlocked };
  }

  const { error } = await supabase
    .from("customers")
    .update({ deleted_at: new Date().toISOString() })
    .eq("id", id)
    .is("deleted_at", null);

  if (error) {
    if (error.message.includes("CUSTOMER_HAS_ACTIVE_DEALS")) {
      return { ok: false, error: t.customers.deleteBlocked };
    }
    console.error("deleteCustomerAction", error);
    return { ok: false, error: t.common.error };
  }

  revalidatePath("/customers");
  revalidatePath("/dashboard");
  revalidatePath("/analytics");
  redirect("/customers");
}

export async function addInteractionAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const t = getDictionary(await getLocale());
  const { supabase, user, profile } = await requireUser();
  const customerId = asString(formData.get("customerId"));
  const type = asString(formData.get("type")) as InteractionType;
  const content = asString(formData.get("content"));

  if (profile.role === "employee") return { ok: false, error: t.common.noPermission };
  if (!isValidUuid(customerId)) return { ok: false, error: t.validation.invalidId };
  if (!INTERACTION_TYPES.includes(type)) {
    return { ok: false, error: t.validation.required };
  }
  if (!content) return { ok: false, error: t.validation.required };
  if (content.length > 2000) return { ok: false, error: t.validation.tooLong };

  const { error } = await supabase.from("customer_interactions").insert({
    customer_id: customerId,
    type,
    content,
    created_by: user.id,
  });

  if (error) {
    console.error("addInteractionAction", error);
    return { ok: false, error: t.common.error };
  }

  revalidatePath(`/customers/${customerId}`);
  return { ok: true };
}
