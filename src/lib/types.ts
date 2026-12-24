export type UserRole = "admin" | "manager" | "employee";
export type DealStatus = "new" | "in_progress" | "negotiation" | "completed" | "cancelled";
export type TaskPriority = "low" | "medium" | "high" | "urgent";
export type CustomerType = "individual" | "company";
export type InteractionType = "call" | "meeting" | "email" | "note";

export const DEAL_STATUSES: DealStatus[] = [
  "new",
  "in_progress",
  "negotiation",
  "completed",
  "cancelled",
];
export const ACTIVE_DEAL_STATUSES: DealStatus[] = ["new", "in_progress", "negotiation"];
export const TASK_PRIORITIES: TaskPriority[] = ["low", "medium", "high", "urgent"];
export const CUSTOMER_TYPES: CustomerType[] = ["individual", "company"];
export const INTERACTION_TYPES: InteractionType[] = ["call", "meeting", "email", "note"];

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  locale: "kk" | "ru";
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Customer {
  id: string;
  full_name: string;
  email: string | null;
  phone: string | null;
  type: CustomerType;
  notes: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export interface Deal {
  id: string;
  title: string;
  customer_id: string;
  amount: number;
  status: DealStatus;
  manager_id: string;
  description: string | null;
  closed_at: string | null;
  created_at: string;
  updated_at: string;
  customers?: { full_name: string } | null;
  profiles?: { full_name: string; email: string } | null;
}

export interface Task {
  id: string;
  title: string;
  description: string | null;
  assignee_id: string;
  created_by: string | null;
  customer_id: string | null;
  due_at: string | null;
  priority: TaskPriority;
  is_completed: boolean;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
  profiles?: { full_name: string; email: string } | null;
  customers?: { full_name: string } | null;
}

export interface CustomerInteraction {
  id: string;
  customer_id: string;
  type: InteractionType;
  content: string;
  created_by: string;
  created_at: string;
  profiles?: { full_name: string; email: string } | null;
}

export interface ActionState {
  ok: boolean;
  error?: string;
  message?: string;
}

export const initialActionState: ActionState = { ok: false };
