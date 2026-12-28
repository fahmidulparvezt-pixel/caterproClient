import { toNextJsHandler } from "better-auth/next-js";
import { auth } from "@/lib/auth";

const handlers = toNextJsHandler(auth);

// auth.js keeps the Mongo client on globalThis. connect() does nothing when the
// client is already connected, and opens a new connection when it was closed.
async function ensureDb() {
  await globalThis._mongoClient?.connect();
}

export async function GET(request) {
  await ensureDb();
  return handlers.GET(request);
}

export async function POST(request) {
  await ensureDb();
  return handlers.POST(request);
}