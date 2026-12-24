"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getDictionary, getLocale } from "@/lib/i18n";
import { TASK_PRIORITIES } from "@/lib/types";
import type { ActionState, TaskPriority } from "@/lib/types";
import { asString, isValidUuid, parseOptionalDate } from "@/lib/validation";

function revalidateTasks() {
  revalidatePath("/tasks");
  revalidatePath("/calendar");
  revalidatePath("/dashboard");
  revalidatePath("/analytics");
}

export async function createTaskAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const t = getDictionary(await getLocale());
  const { supabase, user, profile } = await requireUser();
  const title = asString(formData.get("title"));
  const description = asString(formData.get("description"));
  const assigneeInput = asString(formData.get("assigneeId"));
  const assigneeId = profile.role === "admin" ? assigneeInput || user.id : user.id;
  const isManager = profile.role === "admin" || profile.role === "manager";
  const customerInput = isManager ? asString(formData.get("customerId")) : "";
  const priority = asString(formData.get("priority")) as TaskPriority;
  const dueValue = asString(formData.get("dueAt"));
  const dueAt = parseOptionalDate(dueValue);

  if (!title) return { ok: false, error: t.validation.required };
  if (title.length > 200) return { ok: false, error: t.validation.nameLength };
  if (description.length > 2000) return { ok: false, error: t.validation.tooLong };
  if (!isValidUuid(assigneeId)) return { ok: false, error: t.validation.required };
  if (customerInput && !isValidUuid(customerInput)) {
    return { ok: false, error: t.validation.required };
  }
  if (!TASK_PRIORITIES.includes(priority)) {
    return { ok: false, error: t.validation.required };
  }
  if (dueAt === undefined) return { ok: false, error: t.validation.invalidDate };

  const { error } = await supabase.from("tasks").insert({
    title,
    description: description || null,
    assignee_id: assigneeId,
    customer_id: customerInput || null,
    priority,
    due_at: dueAt,
    created_by: user.id,
  });

  if (error) {
    console.error("createTaskAction", error);
    return { ok: false, error: t.common.error };
  }

  revalidateTasks();
  redirect("/tasks");
}

export async function updateTaskAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const t = getDictionary(await getLocale());
  const { supabase, user, profile } = await requireUser();
  const id = asString(formData.get("id"));
  const title = asString(formData.get("title"));
  const description = asString(formData.get("description"));
  const assigneeInput = asString(formData.get("assigneeId"));
  const priority = asString(formData.get("priority")) as TaskPriority;
  const dueValue = asString(formData.get("dueAt"));
  const dueAt = parseOptionalDate(dueValue);
  const isCompleted = formData.get("isCompleted") === "on";

  if (!isValidUuid(id)) return { ok: false, error: t.validation.invalidId };
  if (!title) return { ok: false, error: t.validation.required };
  if (title.length > 200) return { ok: false, error: t.validation.nameLength };
  if (description.length > 2000) return { ok: false, error: t.validation.tooLong };
  if (!TASK_PRIORITIES.includes(priority)) {
    return { ok: false, error: t.validation.required };
  }
  if (dueAt === undefined) return { ok: false, error: t.validation.invalidDate };

  const { data: existing } = await supabase
    .from("tasks")
    .select("id, assignee_id")
    .eq("id", id)
    .maybeSingle();

  if (!existing) return { ok: false, error: t.tasks.notFound };
  if (profile.role !== "admin" && existing.assignee_id !== user.id) {
    return { ok: false, error: t.common.error };
  }

  const assigneeId =
    profile.role === "admin" ? assigneeInput || existing.assignee_id : user.id;
  const isManager = profile.role === "admin" || profile.role === "manager";
  const customerInput = isManager ? asString(formData.get("customerId")) : "";

  if (!isValidUuid(assigneeId)) return { ok: false, error: t.validation.required };
  if (customerInput && !isValidUuid(customerInput)) {
    return { ok: false, error: t.validation.required };
  }

  const { error } = await supabase
    .from("tasks")
    .update({
      title,
      description: description || null,
      assignee_id: assigneeId,
      priority,
      due_at: dueAt,
      is_completed: isCompleted,
      ...(isManager ? { customer_id: customerInput || null } : {}),
    })
    .eq("id", id);

  if (error) {
    console.error("updateTaskAction", error);
    return { ok: false, error: t.common.error };
  }

  revalidateTasks();
  redirect("/tasks");
}

export async function toggleTaskAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const t = getDictionary(await getLocale());
  const { supabase, user, profile } = await requireUser();
  const taskId = asString(formData.get("id"));
  const isCompleted = asString(formData.get("isCompleted")) === "true";

  if (!isValidUuid(taskId)) return { ok: false, error: t.validation.invalidId };

  const { data: existing } = await supabase
    .from("tasks")
    .select("id, assignee_id")
    .eq("id", taskId)
    .maybeSingle();

  if (!existing) return { ok: false, error: t.tasks.notFound };
  if (profile.role !== "admin" && existing.assignee_id !== user.id) {
    return { ok: false, error: t.common.error };
  }

  const { error } = await supabase
    .from("tasks")
    .update({ is_completed: isCompleted })
    .eq("id", taskId);

  if (error) {
    console.error("toggleTaskAction", error);
    return { ok: false, error: t.common.error };
  }

  revalidateTasks();
  return { ok: true };
}

export async function deleteTaskAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const t = getDictionary(await getLocale());
  const { supabase, profile } = await requireUser();
  const id = asString(formData.get("id"));

  if (!isValidUuid(id)) return { ok: false, error: t.validation.invalidId };
  if (profile.role !== "admin") return { ok: false, error: t.common.noPermission };

  const { data: existing } = await supabase
    .from("tasks")
    .select("id")
    .eq("id", id)
    .maybeSingle();

  if (!existing) return { ok: false, error: t.tasks.notFound };

  const { error } = await supabase.from("tasks").delete().eq("id", id);

  if (error) {
    console.error("deleteTaskAction", error);
    return { ok: false, error: t.common.error };
  }

  revalidateTasks();
  redirect("/tasks");
}
