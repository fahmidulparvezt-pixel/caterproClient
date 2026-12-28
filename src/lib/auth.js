import dns from "node:dns";
import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { jwt } from "better-auth/plugins";
import { nextCookies } from "better-auth/next-js";
import { MongoClient } from "mongodb";

// Some ISPs block SRV lookups (mongodb+srv). Use public DNS servers instead.
dns.setServers(["8.8.8.8", "1.1.1.1"]);

// Reuse one Mongo connection across hot reloads in dev
const globalForMongo = globalThis;
const client = (globalForMongo._mongoClient ??= new MongoClient(process.env.MONGODB_URI));
const db = client.db(process.env.DB_NAME || "caterpro");

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL,
  secret: process.env.BETTER_AUTH_SECRET,
  database: mongodbAdapter(db, { client }),
  trustedOrigins: [process.env.BETTER_AUTH_URL],

  emailAndPassword: { enabled: true, minPasswordLength: 6 },

  // Google login turns on automatically once the keys exist in .env.local
  ...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
    ? {
        socialProviders: {
          google: {
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
          },
        },
      }
    : {}),

  user: {
    additionalFields: {
      // input:false => nobody can make themselves admin/manager while signing up
      role: { type: "string", defaultValue: "customer", input: false },
      isActive: { type: "boolean", defaultValue: true, input: false },
      // manager business details (names match the server's GET /api/packages/:id)
      businessName: { type: "string", required: false },
      businessDescription: { type: "string", required: false },
      businessImage: { type: "string", required: false },
      phone: { type: "string", required: false },
      address: { type: "string", required: false },
    },
  },

  plugins: [
    jwt(), // issues JWTs; the Express server verifies them via /api/auth/jwks
    nextCookies(), // keep this last
  ],
});