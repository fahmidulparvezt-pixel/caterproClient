import { authClient } from "./auth-client";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

async function getToken() {
  try {
    const { data } = await authClient.token();
    return data?.token || null;
  } catch {
    return null;
  }
}

function buildQuery(query = {}) {
  const params = new URLSearchParams();
  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") params.set(key, value);
  });
  const qs = params.toString();
  return qs ? `?${qs}` : "";
}

/**
 * api("/api/packages", { query: { q: "wedding", page: 1 } })
 * api("/api/bookings", { method: "POST", body: {...}, auth: true })
 * Returns the parsed JSON ({ data, meta? }). Throws an Error with .status and .details on failure.
 */
export async function api(path, { method = "GET", body, query, auth = false } = {}) {
  const headers = { "Content-Type": "application/json" };

  if (auth) {
    const token = await getToken();
    if (!token) {
      const err = new Error("Please log in to continue");
      err.status = 401;
      throw err;
    }
    headers.Authorization = `Bearer ${token}`;
  }

  let res;
  try {
    res = await fetch(`${API_URL}${path}${buildQuery(query)}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
      cache: "no-store",
    });
  } catch {
    throw new Error("Cannot reach the server. Please try again.");
  }

  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(json.message || "Something went wrong");
    err.status = res.status;
    err.details = json.details;
    throw err;
  }
  return json;
}