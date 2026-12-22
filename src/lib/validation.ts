export function asString(value: FormDataEntryValue | null | undefined) {
  return typeof value === "string" ? value.trim() : "";
}

export function isEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export function isValidUuid(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value,
  );
}

export function parseAmount(value: string) {
  const compact = value.replace(/[\s\u00a0\u202f]/g, "");
  if (!compact) return NaN;

  let normalized = compact;
  const hasComma = compact.includes(",");
  const hasDot = compact.includes(".");

  if (hasComma && hasDot) {
    normalized =
      compact.lastIndexOf(",") > compact.lastIndexOf(".")
        ? compact.replace(/\./g, "").replace(",", ".")
        : compact.replace(/,/g, "");
    if (!/^\d+(\.\d+)?$/.test(normalized)) return NaN;
  } else if (hasComma) {
    if (compact.split(",").length > 2) {
      if (!/^\d{1,3}(,\d{3})+$/.test(compact)) return NaN;
      normalized = compact.replace(/,/g, "");
    } else {
      if (!/^\d+,\d+$/.test(compact)) return NaN;
      normalized = compact.replace(",", ".");
    }
  } else if (hasDot) {
    if (compact.split(".").length > 2) {
      if (!/^\d{1,3}(\.\d{3})+$/.test(compact)) return NaN;
      normalized = compact.replace(/\./g, "");
    } else if (!/^\d+\.\d+$/.test(compact)) {
      return NaN;
    }
  } else if (!/^\d+$/.test(compact)) {
    return NaN;
  }

  const amount = Number(normalized);
  return Number.isFinite(amount) ? amount : NaN;
}

export function parseOptionalDate(value: string): string | null | undefined {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return undefined;
  return date.toISOString();
}
