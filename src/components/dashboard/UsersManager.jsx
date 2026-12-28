"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { toast } from "sonner";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import ConfirmDialog from "@/components/dashboard/ConfirmDialog";
import { api } from "@/lib/api";

const selectClass =
  "h-9 rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring";

const formatDate = (d) =>
  d ? new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "-";

export default function UsersManager({ role }) {
  const isManager = role === "manager";
  const label = isManager ? "manager" : "customer";
  const basePath = isManager ? "/dashboard/admin/managers" : "/dashboard/admin/customers";
  const otherRoles = ["customer", "manager", "admin"].filter((r) => r !== role);

  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [users, setUsers] = useState(null);
  const [error, setError] = useState("");
  const [confirm, setConfirm] = useState(null); // { kind: "status" | "role", user, role? }
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(
      () => {
        setUsers(null);
        setError("");
        api(`/api/admin/${isManager ? "managers" : "customers"}`, {
          auth: true,
          query: { q: q.trim(), status },
        })
          .then((res) => !cancelled && setUsers(res.data))
          .catch((e) => !cancelled && setError(e.message));
      },
      q ? 350 : 0
    );
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [q, status, isManager, reloadKey]);

  async function handleConfirm() {
    const { kind, user } = confirm;
    setBusy(true);
    try {
      if (kind === "status") {
        const next = user.isActive === false; // inactive -> activate, otherwise deactivate
        await api(`/api/admin/users/${user._id}/status`, { method: "PATCH", auth: true, body: { isActive: next } });
        toast.success(next ? "Account activated" : "Account deactivated");
      } else {
        await api(`/api/admin/users/${user._id}/role`, {
          method: "PATCH",
          auth: true,
          body: { role: confirm.role },
        });
        toast.success(`Role changed to ${confirm.role}`);
      }
      setConfirm(null);
      setReloadKey((k) => k + 1);
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusy(false);
    }
  }

  const target = confirm?.user;
  const deactivating = target && target.isActive !== false;
  const makingAdmin = confirm?.kind === "role" && confirm.role === "admin";

  let title = "";
  let description = "";
  if (confirm?.kind === "status") {
    title = deactivating ? "Deactivate this account?" : "Activate this account?";
    description = deactivating
      ? `${target?.name} will no longer be able to use their dashboard.`
      : `${target?.name} will be able to use their dashboard again.`;
  } else if (confirm?.kind === "role") {
    title = `Change role to ${confirm.role}?`;
    description = makingAdmin
      ? `${target?.name} will get full admin access. Admin accounts cannot be changed back from the dashboard.`
      : `${target?.name} will get the ${confirm.role} dashboard the next time they log in.`;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold">{isManager ? "Managers" : "Customers"}</h1>
        <p className="text-muted-foreground">
          {isManager ? "Caterers who list packages and handle bookings." : "People who book catering packages."}
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by name or email..."
            className="pl-9"
            aria-label="Search"
          />
        </div>
        <select className={selectClass} value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Status">
          <option value="">All accounts</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      {error ? (
        <p className="rounded-lg border border-dashed p-8 text-center text-muted-foreground">{error}</p>
      ) : !users ? (
        <Skeleton className="h-64 rounded-xl" />
      ) : users.length === 0 ? (
        <p className="rounded-lg border border-dashed p-10 text-center text-muted-foreground">No {label}s found.</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{isManager ? "Manager" : "Customer"}</TableHead>
                {isManager && <TableHead>Business</TableHead>}
                <TableHead>Joined</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((u) => (
                <TableRow key={u._id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar>
                        <AvatarFallback>{(u.name || "U").charAt(0).toUpperCase()}</AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium">{u.name}</p>
                        <p className="text-xs text-muted-foreground">{u.email}</p>
                      </div>
                    </div>
                  </TableCell>
                  {isManager && <TableCell>{u.businessName || "-"}</TableCell>}
                  <TableCell className="whitespace-nowrap">{formatDate(u.createdAt)}</TableCell>
                  <TableCell>
                    <Badge variant={u.isActive === false ? "secondary" : "default"}>
                      {u.isActive === false ? "Inactive" : "Active"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-2">
                      <Link href={`${basePath}/${u._id}`} className={buttonVariants({ variant: "outline", size: "sm" })}>
                        Details
                      </Link>
                      <select
                        className={selectClass}
                        value=""
                        onChange={(e) =>
                          e.target.value && setConfirm({ kind: "role", user: u, role: e.target.value })
                        }
                        aria-label={`Change role of ${u.name}`}
                      >
                        <option value="">Change role</option>
                        {otherRoles.map((r) => (
                          <option key={r} value={r}>
                            Make {r}
                          </option>
                        ))}
                      </select>
                      <Button variant="outline" size="sm" onClick={() => setConfirm({ kind: "status", user: u })}>
                        {u.isActive === false ? "Activate" : "Deactivate"}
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
        open={Boolean(confirm)}
        title={title}
        description={description}
        confirmLabel="Confirm"
        destructive={(confirm?.kind === "status" && deactivating) || makingAdmin}
        loading={busy}
        onConfirm={handleConfirm}
        onCancel={() => setConfirm(null)}
      />
    </div>
  );
}