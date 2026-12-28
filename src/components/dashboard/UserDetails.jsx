"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import StatusBadge from "@/components/dashboard/StatusBadge";
import { formatPrice } from "@/components/packages/PackageCard";
import { api } from "@/lib/api";

const formatDate = (d) =>
  d ? new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "-";

export default function UserDetails({ id, backHref }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api(`/api/admin/users/${id}`, { auth: true })
      .then((res) => setData(res.data))
      .catch((e) => setError(e.message));
  }, [id]);

  if (error) return <p className="rounded-lg border border-dashed p-8 text-center">{error}</p>;
  if (!data) return <Skeleton className="h-96 rounded-xl" />;

  const { user, packages, bookings } = data;
  const isManager = user.role === "manager";

  const info = [
    ["Email", user.email],
    ["Phone", user.phone || "-"],
    ["Address", user.address || "-"],
    ["Joined", formatDate(user.createdAt)],
    ...(isManager
      ? [
          ["Business name", user.businessName || "-"],
          ["Business description", user.businessDescription || "-"],
        ]
      : []),
  ];

  return (
    <div className="space-y-6">
      <Link href={backHref} className="text-sm text-muted-foreground hover:text-foreground">
        ← Back
      </Link>

      <div className="flex flex-wrap items-center gap-3">
        <h1 className="font-serif text-3xl font-bold">{user.name}</h1>
        <Badge variant="secondary" className="capitalize">{user.role || "customer"}</Badge>
        <Badge variant={user.isActive === false ? "secondary" : "default"}>
          {user.isActive === false ? "Inactive" : "Active"}
        </Badge>
      </div>

      <section className="rounded-xl border bg-card p-5">
        <dl className="grid gap-4 text-sm sm:grid-cols-2">
          {info.map(([term, value]) => (
            <div key={term} className="min-w-0 break-words">
              <dt className="text-muted-foreground">{term}</dt>
              <dd className="font-medium">{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      {isManager && (
        <section className="space-y-3">
          <h2 className="font-serif text-xl font-bold">Packages ({packages.length})</h2>
          {packages.length === 0 ? (
            <p className="rounded-lg border border-dashed p-6 text-center text-muted-foreground">No packages.</p>
          ) : (
            <div className="overflow-x-auto rounded-xl border bg-card">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Package</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Price / person</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {packages.map((p) => (
                    <TableRow key={p._id}>
                      <TableCell className="font-medium">{p.name}</TableCell>
                      <TableCell>{p.category}</TableCell>
                      <TableCell>{formatPrice(p.pricePerPerson)}</TableCell>
                      <TableCell className="capitalize">{p.status}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </section>
      )}

      <section className="space-y-3">
        <h2 className="font-serif text-xl font-bold">Bookings ({bookings.length})</h2>
        {bookings.length === 0 ? (
          <p className="rounded-lg border border-dashed p-6 text-center text-muted-foreground">No bookings.</p>
        ) : (
          <div className="overflow-x-auto rounded-xl border bg-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{isManager ? "Customer" : "Package"}</TableHead>
                  <TableHead>Event date</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Payment</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {bookings.map((b) => (
                  <TableRow key={b._id}>
                    <TableCell className="font-medium">
                      {isManager ? b.customerName : b.packageSnapshot?.name}
                    </TableCell>
                    <TableCell>{formatDate(b.eventDate)}</TableCell>
                    <TableCell>{formatPrice(b.totalAmount)}</TableCell>
                    <TableCell><StatusBadge status={b.status} /></TableCell>
                    <TableCell><StatusBadge status={b.paymentStatus} type="payment" /></TableCell>
                    <TableCell className="text-right">
                      <Link
                        href={`/dashboard/admin/bookings/${b._id}`}
                        className={buttonVariants({ variant: "outline", size: "sm" })}
                      >
                        View
                      </Link>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </section>
    </div>
  );
}