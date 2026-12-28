"use client";

import { useState } from "react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";

const personalFields = [
  { name: "name", label: "Your name", required: true, minLength: 2 },
  { name: "image", label: "Profile image URL", type: "url" },
  { name: "phone", label: "Phone", type: "tel", pattern: "[0-9+\\- ]{6,20}" },
  { name: "address", label: "Address" },
];

const businessFields = [
  { name: "businessName", label: "Business name" },
  { name: "businessImage", label: "Business image URL", type: "url" },
];

const inputClass =
  "mt-1 w-full rounded-md border bg-background px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-primary";

export default function ProfileForm() {
  const { data: session, isPending } = authClient.useSession();
  const [saving, setSaving] = useState(false);

  if (isPending) return <p className="text-muted-foreground">Loading...</p>;
  if (!session) return null;

  const isManager = session.user.role === "manager";
  const fields = isManager ? [...personalFields, ...businessFields] : personalFields;

  async function handleSubmit(event) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    setSaving(true);
    try {
      const { error } = await authClient.updateUser(values);
      if (error) toast.error(error.message || "Could not save profile");
      else toast.success("Profile saved");
    } catch {
      toast.error("Could not save profile");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-xl space-y-4">
      <p className="text-sm text-muted-foreground">Email: {session.user.email}</p>

      {fields.map(({ name, label, type = "text", ...rules }) => (
        <label key={name} className="block text-sm font-medium">
          {label}
          <input
            name={name}
            type={type}
            defaultValue={session.user[name] || ""}
            className={inputClass}
            {...rules}
          />
        </label>
      ))}

      {isManager && (
        <label className="block text-sm font-medium">
          Business description
          <textarea
            name="businessDescription"
            rows={4}
            maxLength={500}
            defaultValue={session.user.businessDescription || ""}
            className={inputClass}
          />
        </label>
      )}

      <button
        type="submit"
        disabled={saving}
        className="rounded-md bg-primary px-5 py-2 text-sm font-medium text-primary-foreground disabled:opacity-60"
      >
        {saving ? "Saving..." : "Save profile"}
      </button>
    </form>
  );
}