"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import StatusBadge from "@/components/dashboard/StatusBadge";
import { formatPrice } from "@/components/packages/PackageCard";
import { api } from "@/lib/api";

const STATUSES = ["pending", "confirmed", "preparation", "in_progress", "completed", "rejected", "cancelled"];
const PAYMENTS = ["unpaid", "pending", "paid", "failed", "refunded"];
const EMPTY = { customer: "", managerId: "", status: "", paymentStatus: "", from: "", to: "" };

const fieldClass = "h-9 w-full rounded-md border border-input bg-background px-3 text-sm";
const label = (s) => s.replace("_", " ").replace(/^\w/, (c) => c.toUpperCase());
const formatDate = (d) =>
  new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

export default function AdminBookings() {
  const [form, setForm] = useState(EMPTY);
  const [filters, setFilters] = useState(EMPTY);
  const [bookings, setBookings] = useState(null);
  const [managers, setManagers] = useState({});
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const query = Object.fromEntries(Object.entries(filters).filter(([, v]) => v));
    if (query.to) query.to = `${query.to}T23:59:59.999Z`;

    api("/api/bookings/admin/all", { auth: true, query })
      .then((res) => {
        if (!active) return;
        setBookings(res.data);
        setManagers((prev) => ({
          ...prev,
          ...Object.fromEntries(res.data.map((b) => [b.managerId, b.packageSnapshot?.businessName || b.managerId])),
        }));
      })
      .catch((e) => active && setError(e.message));

    return () => {
      active = false;
    };
  }, [filters]);

  function apply(next) {
    setError("");
    setBookings(null);
    setFilters({ ...next });
  }

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold">All bookings</h1>
        <p className="text-muted-foreground">Search and review bookings across the platform.</p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          apply(form);
        }}
        className="grid gap-3 rounded-xl border bg-card p-4 sm:grid-cols-2 lg:grid-cols-3"
      >
        <input className={fieldClass} placeholder="Customer name" aria-label="Customer name" value={form.customer} onChange={set("customer")} />
        <select className={fieldClass} aria-label="Manager" value={form.managerId} onChange={set("managerId")}>
          <option value="">All caterers</option>
          {Object.entries(managers).map(([id, name]) => (
            <option key={id} value={id}>{name}</option>
          ))}
        </select>
        <select className={fieldClass} aria-label="Booking status" value={form.status} onChange={set("status")}>
          <option value="">All booking statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>{label(s)}</option>
          ))}
        </select>
        <select className={fieldClass} aria-label="Payment status" value={form.paymentStatus} onChange={set("paymentStatus")}>
          <option value="">All payment statuses</option>
          {PAYMENTS.map((s) => (
            <option key={s} value={s}>{label(s)}</option>
          ))}
        </select>
        <label className="flex items-center gap-2 text-sm">
          From
          <input type="date" className={fieldClass} value={form.from} onChange={set("from")} />
        </label>
        <label className="flex items-center gap-2 text-sm">
          To
          <input type="date" className={fieldClass} value={form.to} onChange={set("to")} />
        </label>
        <div className="flex gap-2">
          <Button type="submit">Apply filters</Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setForm(EMPTY);
              apply(EMPTY);
            }}
          >
            Clear
          </Button>
        </div>
      </form>

      {error ? (
        <p className="rounded-lg border border-dashed p-8 text-center text-muted-foreground">{error}</p>
      ) : !bookings ? (
        <Skeleton className="h-64 rounded-xl" />
      ) : bookings.length === 0 ? (
        <p className="rounded-lg border border-dashed p-10 text-center">No bookings found</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Customer</TableHead>
                <TableHead>Package</TableHead>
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
                  <TableCell className="font-medium">{b.customerName}</TableCell>
                  <TableCell>{b.packageSnapshot?.name}</TableCell>
                  <TableCell>{formatDate(b.eventDate)}</TableCell>
                  <TableCell>{formatPrice(b.totalAmount)}</TableCell>
                  <TableCell><StatusBadge status={b.status} /></TableCell>
                  <TableCell><StatusBadge status={b.paymentStatus} type="payment" /></TableCell>
                  <TableCell className="text-right">
                    <Link href={`/dashboard/admin/bookings/${b._id}`} className={buttonVariants({ variant: "outline", size: "sm" })}>
                      View
                    </Link>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}