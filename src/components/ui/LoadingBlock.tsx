export function LoadingBlock({ label }: { label: string }) {
  return (
    <div
      className="flex items-center justify-center gap-3 py-16 text-sm font-medium text-muted"
      role="status"
      aria-live="polite"
    >
      <span
        className="h-5 w-5 animate-spin rounded-full border-2 border-border border-t-primary"
        aria-hidden="true"
      />
      {label}
    </div>
  );
}
