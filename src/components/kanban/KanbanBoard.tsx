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
import { updateDealStatusAction } from "@/lib/actions/deals";
import { formatMoney } from "@/lib/format";
import type { Dictionary, Locale } from "@/lib/i18n";
import { DEAL_STATUSES, type Deal, type DealStatus } from "@/lib/types";

function KanbanCard({
  deal,
  dictionary: t,
  locale,
  onMove,
}: {
  deal: Deal;
  dictionary: Dictionary;
  locale: Locale;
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
      className={`rounded-lg border border-border bg-surface p-3 shadow-sm ${
        isDragging ? "relative z-50 opacity-90 shadow-lg" : ""
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-medium text-foreground">{deal.title}</p>
        <button
          type="button"
          {...attributes}
          {...listeners}
          aria-label={`${t.kanban.hint}: ${deal.title}`}
          className="shrink-0 cursor-grab touch-none rounded px-1 text-muted hover:bg-background active:cursor-grabbing"
        >
          ⋮⋮
        </button>
      </div>
      <p className="mt-1 text-xs text-muted">
        {deal.customers?.full_name ?? "—"}
      </p>
      <p className="mt-2 text-sm font-semibold text-foreground">
        {formatMoney(Number(deal.amount), locale)}
      </p>
      <p className="mt-1 text-xs text-muted">
        {deal.profiles?.full_name || deal.profiles?.email || "—"}
      </p>
      <select
        aria-label={`${t.deals.status}: ${deal.title}`}
        value={deal.status}
        onChange={(event) => onMove(deal.id, event.target.value as DealStatus)}
        className="mt-3 w-full rounded-md border border-border bg-background px-2 py-1 text-xs text-foreground outline-none focus:border-primary"
      >
        {DEAL_STATUSES.map((status) => (
          <option key={status} value={status}>
            {t.dealStatus[status]}
          </option>
        ))}
      </select>
    </div>
  );
}

function KanbanColumn({
  status,
  dictionary: t,
  locale,
  deals,
  onMove,
}: {
  status: DealStatus;
  dictionary: Dictionary;
  locale: Locale;
  deals: Deal[];
  onMove: (id: string, status: DealStatus) => void;
}) {
  const { isOver, setNodeRef } = useDroppable({ id: status });

  return (
    <section
      ref={setNodeRef}
      className={`w-[280px] shrink-0 rounded-lg border p-3 transition xl:w-auto xl:flex-1 ${
        isOver ? "border-primary bg-primary/5" : "border-border bg-background"
      }`}
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-foreground">{t.dealStatus[status]}</h2>
        <span className="rounded-full bg-surface px-2 py-0.5 text-xs font-medium text-muted">
          {deals.length}
        </span>
      </div>
      <div className="space-y-3">
        {deals.length === 0 ? (
          <p className="rounded-lg border border-dashed border-border px-3 py-6 text-center text-xs text-muted">
            {t.kanban.noDeals}
          </p>
        ) : (
          deals.map((deal) => (
            <KanbanCard
              key={deal.id}
              deal={deal}
              dictionary={t}
              locale={locale}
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
  locale,
}: {
  deals: Deal[];
  dictionary: Dictionary;
  locale: Locale;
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
        <p className="text-muted">{t.kanban.hint}</p>
        {isPending && <p className="text-muted">{t.common.saving}</p>}
      </div>
      {error && (
        <p role="alert" className="mb-4 rounded-lg border border-danger/30 bg-red-50 px-3 py-2 text-sm text-danger">
          {error}
        </p>
      )}
      {message && (
        <p role="status" className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
          {message}
        </p>
      )}
      <DndContext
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
              locale={locale}
              deals={items.filter((deal) => deal.status === status)}
              onMove={moveDeal}
            />
          ))}
        </div>
      </DndContext>
    </div>
  );
}
