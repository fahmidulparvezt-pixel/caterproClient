// Only allow redirects inside our own site (blocks ?redirect=https://evil.com)
export function safeRedirect(value, fallback = "/dashboard") {
  if (typeof value === "string" && value.startsWith("/") && !value.startsWith("//")) return value;
  return fallback;
}