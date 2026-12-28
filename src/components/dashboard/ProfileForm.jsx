"use client";

import { useState } from "react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";

const fields = [
  { name: "businessName", label: "Business name" },
  { name: "phone", label: "Phone", type: "tel" },
  { name: "address", label: "Address" },
  { name: "businessImage", label: "Business image URL", type: "url" },
];

const inputClass =
  "mt-1 w-full rounded-md border bg-background px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-primary";

export default function ProfileForm() {
  const { data: session, isPending } = authClient.useSession();
  const [saving, setSaving] = useState(false);

  if (isPending) return <p className="text-muted-foreground">Loading...</p>;
  if (!session) return null;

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
      {fields.map((field) => (
        <label key={field.name} className="block text-sm font-medium">
          {field.label}
          <input
            name={field.name}
            type={field.type || "text"}
            defaultValue={session.user[field.name] || ""}
            className={inputClass}
          />
        </label>
      ))}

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