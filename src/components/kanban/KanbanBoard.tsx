"use client";

import {
  closestCorners,
  DndContext,
  PointerSensor,
  TouchSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { useState, useTransition } from "react";
import { Icon } from "@/components/ui/Icon";
import { updateDealStatusAction } from "@/lib/actions/deals";
import { formatMoney } from "@/lib/format";
import type { Dictionary } from "@/lib/i18n";
import { DEAL_STATUSES, type Deal, type DealStatus } from "@/lib/types";

import { dealStatusDot as statusDot } from "@/components/ui/StatusBadge";

function KanbanCard({
  deal,
  dictionary: t,
  canEdit,
  onMove,
}: {
  deal: Deal;
  dictionary: Dictionary;
  canEdit: boolean;
  onMove: (id: string, status: DealStatus) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: deal.id,
  });

  const style = transform
    ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` }
    : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`panel rounded-2xl p-3.5 transition-shadow ${
        isDragging ? "relative z-50 opacity-95 shadow-lg" : "hover:shadow-md"
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-semibold leading-snug text-foreground">{deal.title}</p>
        {canEdit && (
          <button
            type="button"
            {...attributes}
            {...listeners}
            aria-label={`${t.kanban.hint}: ${deal.title}`}
            className="-mr-1 -mt-1 grid h-7 w-7 shrink-0 cursor-grab touch-none place-items-center rounded-full text-muted transition-colors hover:bg-surface-low hover:text-foreground active:cursor-grabbing"
          >
            <Icon name="grip" className="h-4 w-4" />
          </button>
        )}
      </div>
      <p className="mt-1.5 text-xs text-muted">{deal.customers?.full_name ?? "—"}</p>
      <p className="mt-2.5 text-base font-semibold tabular-nums tracking-tight text-foreground">
        {formatMoney(Number(deal.amount))}
      </p>
      <p className="mt-1 text-xs text-muted">
        {deal.profiles?.full_name || deal.profiles?.email || "—"}
      </p>
      {canEdit && (
        <select
          aria-label={`${t.deals.status}: ${deal.title}`}
          value={deal.status}
          onChange={(event) => onMove(deal.id, event.target.value as DealStatus)}
          className="field mt-3 h-8 cursor-pointer rounded-lg px-2.5 text-xs font-medium"
        >
          {DEAL_STATUSES.map((status) => (
            <option key={status} value={status}>
              {t.dealStatus[status]}
            </option>
          ))}
        </select>
      )}
    </div>
  );
}

function KanbanColumn({
  status,
  dictionary: t,
  deals,
  canEdit,
  onMove,
}: {
  status: DealStatus;
  dictionary: Dictionary;
  deals: Deal[];
  canEdit: boolean;
  onMove: (id: string, status: DealStatus) => void;
}) {
  const { isOver, setNodeRef } = useDroppable({ id: status });

  return (
    <section
      ref={setNodeRef}
      className={`w-[280px] shrink-0 rounded-card border border-border p-3 transition-colors xl:w-auto xl:flex-1 ${
        isOver ? "bg-accent-soft/70 ring-2 ring-accent" : "bg-surface/55"
      }`}
    >
      <div className="mb-3 flex items-center justify-between gap-2 px-1 pt-1">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <span
            className={`h-2 w-2 rounded-full ${statusDot[status]}`}
            aria-hidden="true"
          />
          {t.dealStatus[status]}
        </h2>
        <span className="rounded-full bg-surface px-2.5 py-0.5 text-xs font-bold tabular-nums text-muted">
          {deals.length}
        </span>
      </div>
      <div className="space-y-3">
        {deals.length === 0 ? (
          <p className="rounded-card border border-dashed border-outline/50 px-3 py-7 text-center text-xs text-muted">
            {t.kanban.noDeals}
          </p>
        ) : (
          deals.map((deal) => (
            <KanbanCard
              key={deal.id}
              deal={deal}
              dictionary={t}
              canEdit={canEdit}
              onMove={onMove}
            />
          ))
        )}
      </div>
    </section>
  );
}

export function KanbanBoard({
  deals,
  dictionary: t,
  canEdit,
}: {
  deals: Deal[];
  dictionary: Dictionary;
  canEdit: boolean;
}) {
  const [items, setItems] = useState(deals);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 5 } }),
  );

  function moveDeal(id: string, nextStatus: DealStatus) {
    if (!canEdit) return;
    const current = items.find((deal) => deal.id === id);
    if (!current || current.status === nextStatus) return;

    setError(null);
    setMessage(null);
    setItems((prev) =>
      prev.map((deal) => (deal.id === id ? { ...deal, status: nextStatus } : deal)),
    );

    startTransition(async () => {
      const result = await updateDealStatusAction(id, nextStatus);
      if (!result.ok) {
        setItems((prev) =>
          prev.map((deal) => (deal.id === id ? current : deal)),
        );
        setError(result.error ?? t.kanban.moveError);
      } else {
        setMessage(t.kanban.moved);
      }
    });
  }

  function handleDragEnd(event: DragEndEvent) {
    const overId = String(event.over?.id ?? "");
    if (!DEAL_STATUSES.includes(overId as DealStatus)) return;
    moveDeal(String(event.active.id), overId as DealStatus);
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-sm">
        {canEdit && <p className="text-muted">{t.kanban.hint}</p>}
        {isPending && (
          <p role="status" className="flex items-center gap-2 text-muted">
            <span
              className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-border border-t-primary"
              aria-hidden="true"
            />
            {t.common.saving}
          </p>
        )}
      </div>
      {error && (
        <p
          role="alert"
          className="mb-4 rounded-field bg-danger-container px-3.5 py-2.5 text-sm font-medium text-danger"
        >
          {error}
        </p>
      )}
      {message && (
        <p
          role="status"
          className="mb-4 rounded-field bg-success-container px-3.5 py-2.5 text-sm font-medium text-success"
        >
          {message}
        </p>
      )}
      <DndContext
        id="crm-kanban"
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragEnd={handleDragEnd}
      >
        <div className="flex gap-4 overflow-x-auto pb-2">
          {DEAL_STATUSES.map((status) => (
            <KanbanColumn
              key={status}
              status={status}
              dictionary={t}
              deals={items.filter((deal) => deal.status === status)}
              canEdit={canEdit}
              onMove={moveDeal}
            />
          ))}
        </div>
      </DndContext>
    </div>
  );
}
