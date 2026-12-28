"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import PackageForm from "@/components/dashboard/PackageForm";
import { api } from "@/lib/api";

export default function EditPackagePage() {
  const { id } = useParams();
  const [pkg, setPkg] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/api/packages/manager/mine", { auth: true })
      .then((res) => {
        const found = res.data.find((p) => String(p._id) === id);
        if (found) setPkg(found);
        else setError("Package not found");
      })
      .catch((e) => setError(e.message));
  }, [id]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold">Edit package</h1>
        <p className="text-muted-foreground">Update your package details.</p>
      </div>
      {error ? (
        <p className="rounded-lg border border-dashed p-8 text-center text-muted-foreground">{error}</p>
      ) : !pkg ? (
        <Skeleton className="h-96 rounded-xl" />
      ) : (
        <PackageForm pkg={pkg} />
      )}
    </div>
  );
}