export function BrandMark({
  className = "h-10 w-10",
  label,
  onPrimary = false,
}: {
  className?: string;
  label?: string;
  onPrimary?: boolean;
}) {
  return (
    <span
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={`inline-grid shrink-0 place-items-center rounded-[0.85rem] ${
        onPrimary ? "bg-white text-[#1d3b2a]" : "bg-primary text-primary-on"
      } ${className}`}
    >
      <svg viewBox="0 0 24 24" fill="none" className="h-[56%] w-[56%]" aria-hidden="true">
        <path
          d="M6 17v-6M12 17V6M18 17v-4M4 20h16"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}
