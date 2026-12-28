"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { CalendarDays, CreditCard, MapPin, Users } from "lucide-react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import ConfirmDialog from "@/components/dashboard/ConfirmDialog";
import StatusBadge from "@/components/dashboard/StatusBadge";
import { formatPrice } from "@/components/packages/PackageCard";
import { api } from "@/lib/api";

const STATUSES = ["pending", "confirmed", "preparation", "in_progress", "completed", "rejected", "cancelled"];

const selectClass =
  "h-9 rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring";

const formatDate = (d) =>
  new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

export default function CustomerBookings() {
  const [bookings, setBookings] = useState(null);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("");
  const [payingId, setPayingId] = useState(null);
  const [toCancel, setToCancel] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const load = useCallback(() => {
    api("/api/bookings/mine", { auth: true })
      .then((res) => setBookings(res.data))
      .catch((e) => setError(e.message));
  }, []);

  useEffect(load, [load]);

  async function handlePay(booking) {
    setPayingId(booking._id);
    try {
      const res = await api(`/api/payments/init/${booking._id}`, { method: "POST", auth: true });
      window.location.href = res.data.url; // go to the SSLCommerz payment page
    } catch (e) {
      toast.error(e.message);
      setPayingId(null);
    }
  }

  async function confirmCancel() {
    setCancelling(true);
    try {
      await api(`/api/bookings/${toCancel._id}/cancel`, { method: "PATCH", auth: true });
      toast.success("Booking cancelled");
      setToCancel(null);
      load();
    } catch (e) {
      toast.error(e.message);
    } finally {
      setCancelling(false);
    }
  }

  const list = (bookings || []).filter((b) => !filter || b.status === filter);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-3xl font-bold">My bookings</h1>
          <p className="text-muted-foreground">Track your requests and pay after the event is completed.</p>
        </div>
        <select className={selectClass} value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filter by status">
          <option value="">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s.replace("_", " ").replace(/^\w/, (c) => c.toUpperCase())}
            </option>
          ))}
        </select>
      </div>

      {error ? (
        <p className="rounded-lg border border-dashed p-8 text-center text-muted-foreground">{error}</p>
      ) : !bookings ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-40 rounded-xl" />
          ))}
        </div>
      ) : list.length === 0 ? (
        <div className="rounded-lg border border-dashed p-10 text-center">
          <p className="font-medium">{bookings.length === 0 ? "No bookings yet" : "No bookings with this status"}</p>
          {bookings.length === 0 && (
            <Link href="/packages" className={buttonVariants({ className: "mt-4" })}>
              Browse packages
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {list.map((b) => (
            <Card key={b._id}>
              <CardContent className="flex flex-col gap-4 md:flex-row">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={b.packageSnapshot?.image}
                  alt=""
                  className="h-32 w-full rounded-lg object-cover md:w-44"
                />

                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-serif text-lg font-semibold">{b.packageSnapshot?.name}</h3>
                    <StatusBadge status={b.status} />
                    {(b.status === "completed" || b.paymentStatus !== "unpaid") && (
                      <StatusBadge status={b.paymentStatus} type="payment" />
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {b.eventType}
                    {b.packageSnapshot?.businessName ? ` · by ${b.packageSnapshot.businessName}` : ""}
                  </p>
                  <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm">
                    <span className="flex items-center gap-1">
                      <CalendarDays className="size-4 text-muted-foreground" /> {formatDate(b.eventDate)}
                    </span>
                    <span className="flex items-center gap-1">
                      <Users className="size-4 text-muted-foreground" /> {b.guestCount} guests
                    </span>
                    <span className="flex items-center gap-1">
                      <MapPin className="size-4 text-muted-foreground" /> {b.location}
                    </span>
                  </div>
                  {b.paymentStatus === "paid" && b.transactionId && (
                    <p className="text-xs text-muted-foreground">Transaction ID: {b.transactionId}</p>
                  )}
                </div>

                <div className="flex shrink-0 flex-col items-start justify-between gap-3 md:items-end">
                  <div className="md:text-right">
                    <p className="text-xs text-muted-foreground">Total</p>
                    <p className="text-xl font-bold text-primary">{formatPrice(b.totalAmount)}</p>
                  </div>

                  <Link
                    href={`/dashboard/customer/bookings/${b._id}`}
                    className={buttonVariants({ variant: "outline", size: "sm" })}
                  >
                    View details
                  </Link>

                  {b.awaitingPayment ? (
                    <Button onClick={() => handlePay(b)} disabled={payingId === b._id}>
                      <CreditCard className="size-4" />
                      {payingId === b._id ? "Redirecting..." : "Pay now"}
                    </Button>
                  ) : b.status === "pending" ? (
                    <Button variant="outline" onClick={() => setToCancel(b)}>
                      Cancel request
                    </Button>
                  ) : b.status === "confirmed" || b.status === "preparation" || b.status === "in_progress" ? (
                    <p className="max-w-40 text-xs text-muted-foreground md:text-right">
                      Payment opens after the event is completed.
                    </p>
                  ) : null}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(toCancel)}
        title="Cancel this booking request?"
        description="The caterer has not accepted it yet. You can book again anytime."
        confirmLabel="Yes, cancel"
        destructive
        loading={cancelling}
        onConfirm={confirmCancel}
        onCancel={() => setToCancel(null)}
      />
    </div>
  );
}