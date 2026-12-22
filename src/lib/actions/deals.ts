"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getDictionary, getLocale } from "@/lib/i18n";
import { DEAL_STATUSES } from "@/lib/types";
import type { ActionState, DealStatus } from "@/lib/types";
import { asString, isValidUuid, parseAmount } from "@/lib/validation";

function revalidateDeals() {
  revalidatePath("/deals");
  revalidatePath("/kanban");
  revalidatePath("/dashboard");
  revalidatePath("/analytics");
}

export async function createDealAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const t = getDictionary(await getLocale());
  const { supabase, user, profile } = await requireUser();
  const title = asString(formData.get("title"));
  const customerId = asString(formData.get("customerId"));
  const amount = parseAmount(asString(formData.get("amount")));
  const status = asString(formData.get("status")) as DealStatus;
  const description = asString(formData.get("description"));
  const requestedManagerId = asString(formData.get("managerId"));
  const managerId =
    profile.role === "admin" ? requestedManagerId || user.id : user.id;

  if (profile.role === "employee") return { ok: false, error: t.common.noPermission };
  if (!title) return { ok: false, error: t.validation.required };
  if (title.length > 200) return { ok: false, error: t.validation.nameLength };
  if (!isValidUuid(customerId)) return { ok: false, error: t.validation.required };
  if (!isValidUuid(managerId)) return { ok: false, error: t.validation.required };
  if (!Number.isFinite(amount) || amount < 0) {
    return { ok: false, error: t.validation.amountInvalid };
  }
  if (!DEAL_STATUSES.includes(status)) {
    return { ok: false, error: t.validation.required };
  }
  if (description.length > 2000) return { ok: false, error: t.validation.tooLong };

  const { error } = await supabase.from("deals").insert({
    title,
    customer_id: customerId,
    amount,
    status,
    manager_id: managerId,
    description: description || null,
  });

  if (error) {
    console.error("createDealAction", error);
    return { ok: false, error: t.common.error };
  }

  revalidateDeals();
  redirect("/deals");
}

export async function updateDealAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const t = getDictionary(await getLocale());
  const { supabase, user, profile } = await requireUser();
  const id = asString(formData.get("id"));
  const title = asString(formData.get("title"));
  const customerId = asString(formData.get("customerId"));
  const amount = parseAmount(asString(formData.get("amount")));
  const status = asString(formData.get("status")) as DealStatus;
  const description = asString(formData.get("description"));
  const requestedManagerId = asString(formData.get("managerId"));

  if (profile.role === "employee") return { ok: false, error: t.common.noPermission };
  if (!isValidUuid(id)) return { ok: false, error: t.validation.invalidId };
  if (!title) return { ok: false, error: t.validation.required };
  if (title.length > 200) return { ok: false, error: t.validation.nameLength };
  if (!isValidUuid(customerId)) return { ok: false, error: t.validation.required };
  if (!Number.isFinite(amount) || amount < 0) {
    return { ok: false, error: t.validation.amountInvalid };
  }
  if (!DEAL_STATUSES.includes(status)) {
    return { ok: false, error: t.validation.required };
  }
  if (description.length > 2000) return { ok: false, error: t.validation.tooLong };

  const { data: existing } = await supabase
    .from("deals")
    .select("id, manager_id")
    .eq("id", id)
    .maybeSingle();

  if (!existing) return { ok: false, error: t.deals.notFound };
  if (profile.role !== "admin" && existing.manager_id !== user.id) {
    return { ok: false, error: t.common.error };
  }

  const managerId =
    profile.role === "admin" ? requestedManagerId || existing.manager_id : user.id;

  if (!isValidUuid(managerId)) return { ok: false, error: t.validation.required };

  const { error } = await supabase
    .from("deals")
    .update({
      title,
      customer_id: customerId,
      amount,
      status,
      manager_id: managerId,
      description: description || null,
    })
    .eq("id", id);

  if (error) {
    console.error("updateDealAction", error);
    return { ok: false, error: t.common.error };
  }

  revalidateDeals();
  redirect("/deals");
}

export async function deleteDealAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const t = getDictionary(await getLocale());
  const { supabase, profile } = await requireUser();
  const id = asString(formData.get("id"));

  if (!isValidUuid(id)) return { ok: false, error: t.validation.invalidId };
  if (profile.role !== "admin") return { ok: false, error: t.common.noPermission };

  const { data: existing } = await supabase
    .from("deals")
    .select("id")
    .eq("id", id)
    .maybeSingle();

  if (!existing) return { ok: false, error: t.deals.notFound };

  const { error } = await supabase.from("deals").delete().eq("id", id);

  if (error) {
    console.error("deleteDealAction", error);
    return { ok: false, error: t.common.error };
  }

  revalidateDeals();
  redirect("/deals");
}

export async function updateDealStatusAction(
  dealId: string,
  status: DealStatus,
): Promise<ActionState> {
  const t = getDictionary(await getLocale());
  const { supabase, user, profile } = await requireUser();

  if (!isValidUuid(dealId) || !DEAL_STATUSES.includes(status)) {
    return { ok: false, error: t.validation.invalidId };
  }
  if (profile.role === "employee") {
    return { ok: false, error: t.common.noPermission };
  }

  const { data: existing } = await supabase
    .from("deals")
    .select("id, manager_id")
    .eq("id", dealId)
    .maybeSingle();

  if (!existing) return { ok: false, error: t.deals.notFound };
  if (profile.role !== "admin" && existing.manager_id !== user.id) {
    return { ok: false, error: t.common.error };
  }

  const { error } = await supabase
    .from("deals")
    .update({ status })
    .eq("id", dealId);

  if (error) {
    console.error("updateDealStatusAction", error);
    return { ok: false, error: t.kanban.moveError };
  }

  revalidateDeals();
  return { ok: true };
}
