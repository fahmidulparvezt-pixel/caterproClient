"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatPrice } from "@/components/packages/PackageCard";
import { api } from "@/lib/api";

export default function ManagerPackages() {
  const [packages, setPackages] = useState(null);
  const [error, setError] = useState("");
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(() => {
    api("/api/packages/manager/mine", { auth: true })
      .then((res) => setPackages(res.data))
      .catch((e) => setError(e.message));
  }, []);

  useEffect(load, [load]);

  async function confirmDelete() {
    setDeleting(true);
    try {
      const res = await api(`/api/packages/${toDelete._id}`, { method: "DELETE", auth: true });
      toast.success(res.message || "Package removed");
      setToDelete(null);
      load();
    } catch (e) {
      toast.error(e.message);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-3xl font-bold">My packages</h1>
          <p className="text-muted-foreground">Create and manage your catering packages.</p>
        </div>
        <Link href="/dashboard/manager/packages/new" className={buttonVariants()}>
          <Plus className="size-4" />
          Add package
        </Link>
      </div>

      {error ? (
        <p className="rounded-lg border border-dashed p-8 text-center text-muted-foreground">{error}</p>
      ) : !packages ? (
        <Skeleton className="h-64 rounded-xl" />
      ) : packages.length === 0 ? (
        <div className="rounded-lg border border-dashed p-10 text-center">
          <p className="font-medium">You have no packages yet</p>
          <p className="mt-1 text-sm text-muted-foreground">Create your first package so customers can book it.</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Package</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Price / person</TableHead>
                <TableHead>Min guests</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {packages.map((p) => (
                <TableRow key={p._id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={p.image} alt="" className="size-12 rounded-md object-cover" />
                      <span className="font-medium">{p.name}</span>
                    </div>
                  </TableCell>
                  <TableCell>{p.category}</TableCell>
                  <TableCell>{formatPrice(p.pricePerPerson)}</TableCell>
                  <TableCell>{p.minGuests}</TableCell>
                  <TableCell>
                    <Badge variant={p.status === "published" ? "default" : "secondary"} className="capitalize">
                      {p.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-2">
                      <Link
                        href={`/dashboard/manager/packages/${p._id}/edit`}
                        className={buttonVariants({ variant: "outline", size: "sm" })}
                      >
                        <Pencil className="size-4" />
                        Edit
                      </Link>
                      <Button variant="outline" size="sm" onClick={() => setToDelete(p)}>
                        <Trash2 className="size-4 text-destructive" />
                        Delete
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {/* Simple confirm dialog */}
      {toDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" role="dialog" aria-modal="true">
          <div className="w-full max-w-sm space-y-4 rounded-xl bg-background p-6 shadow-lg">
            <h2 className="font-serif text-xl font-bold">Delete package?</h2>
            <p className="text-sm text-muted-foreground">
              &quot;{toDelete.name}&quot; will be removed. If it already has bookings, it is archived instead so past
              bookings stay safe.
            </p>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setToDelete(null)} disabled={deleting}>
                Cancel
              </Button>
              <Button variant="destructive" onClick={confirmDelete} disabled={deleting}>
                {deleting ? "Deleting..." : "Delete"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}