// Shared redirect hardening for post-login/OAuth `next` targets.
// Only same-origin absolute paths are allowed: blocks //host, /\host and
// percent-encoded variants that browsers normalize into cross-origin Locations.
export function safeInternalPath(value: string, fallback: string): string {
  if (!value.startsWith("/")) return fallback;

  let decoded = value;
  try {
    decoded = decodeURIComponent(value);
  } catch {
    return fallback;
  }

  if (decoded.startsWith("//") || decoded.includes("\\")) return fallback;

  for (let i = 0; i < decoded.length; i++) {
    const code = decoded.charCodeAt(i);
    if (code < 32 || code === 127) return fallback; // control chars / CR-LF
  }

  return value;
}
