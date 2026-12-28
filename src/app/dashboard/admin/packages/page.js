"use client";

import { useEffect, useState } from "react";
import { Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import ConfirmDialog from "@/components/dashboard/ConfirmDialog";
import { formatPrice } from "@/components/packages/PackageCard";
import { api } from "@/lib/api";

const STATUSES = ["published", "hidden", "draft", "archived"];

const selectClass =
  "h-9 rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring";

export default function AdminPackages() {
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("");
  const [categories, setCategories] = useState([]);
  const [packages, setPackages] = useState(null);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    api("/api/categories")
      .then((res) => setCategories(res.data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(
      () => {
        setPackages(null);
        setError("");
        api("/api/packages/admin/all", { auth: true, query: { q: q.trim(), category, status } })
          .then((res) => !cancelled && setPackages(res.data))
          .catch((e) => !cancelled && setError(e.message));
      },
      q ? 350 : 0
    );
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [q, category, status, reloadKey]);

  async function changeStatus(pkg, next) {
    try {
      await api(`/api/packages/${pkg._id}/visibility`, { method: "PATCH", auth: true, body: { status: next } });
      toast.success(`Package is now ${next}`);
      setReloadKey((k) => k + 1);
    } catch (e) {
      toast.error(e.message);
    }
  }

  async function confirmDelete() {
    setDeleting(true);
    try {
      const res = await api(`/api/packages/${toDelete._id}`, { method: "DELETE", auth: true });
      toast.success(res.message || "Package removed");
      setToDelete(null);
      setReloadKey((k) => k + 1);
    } catch (e) {
      toast.error(e.message);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold">Packages</h1>
        <p className="text-muted-foreground">Moderate every package on the platform.</p>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search packages..."
            className="pl-9"
            aria-label="Search packages"
          />
        </div>
        <select className={selectClass} value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Category">
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c._id} value={c.name}>
              {c.name}
            </option>
          ))}
        </select>
        <select className={selectClass} value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Status">
          <option value="">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s} className="capitalize">
              {s}
            </option>
          ))}
        </select>
      </div>

      {error ? (
        <p className="rounded-lg border border-dashed p-8 text-center text-muted-foreground">{error}</p>
      ) : !packages ? (
        <Skeleton className="h-64 rounded-xl" />
      ) : packages.length === 0 ? (
        <p className="rounded-lg border border-dashed p-10 text-center text-muted-foreground">No packages found.</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Package</TableHead>
                <TableHead>Caterer</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Price / person</TableHead>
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
                  <TableCell>{p.businessName || p.managerName || "-"}</TableCell>
                  <TableCell>{p.category}</TableCell>
                  <TableCell>{formatPrice(p.pricePerPerson)}</TableCell>
                  <TableCell>
                    <select
                      className={`${selectClass} capitalize`}
                      value={p.status}
                      onChange={(e) => changeStatus(p, e.target.value)}
                      aria-label={`Status of ${p.name}`}
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end">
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

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete this package?"
        description={`"${toDelete?.name}" will be removed. If it has bookings, it is archived instead so past bookings stay safe.`}
        confirmLabel="Delete"
        destructive
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}