import { cookies } from "next/headers";

export type Theme = "light" | "dark";

export function isTheme(value: string | undefined): value is Theme {
  return value === "light" || value === "dark";
}

export async function getTheme(): Promise<Theme> {
  const store = await cookies();
  const value = store.get("theme")?.value;
  return isTheme(value) ? value : "light";
}
