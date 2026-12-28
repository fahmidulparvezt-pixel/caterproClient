"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import ConfirmDialog from "@/components/dashboard/ConfirmDialog";
import StatusBadge from "@/components/dashboard/StatusBadge";
import { formatPrice } from "@/components/packages/PackageCard";
import { useSession } from "@/lib/auth-client";
import { api } from "@/lib/api";

const STEPS = ["pending", "confirmed", "preparation", "in_progress", "completed"];
const label = (s) => s.replace("_", " ").replace(/^\w/, (c) => c.toUpperCase());
const formatDate = (d) =>
  new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

export default function BookingDetails({ id, backHref }) {
  const { data: session } = useSession();
  const [booking, setBooking] = useState(null);
  const [error, setError] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    api(`/api/bookings/${id}`, { auth: true })
      .then((res) => setBooking(res.data))
      .catch((e) => setError(e.message));
  }, [id]);

  useEffect(load, [load]);

  async function cancel() {
    setBusy(true);
    try {
      await api(`/api/bookings/${id}/cancel`, { method: "PATCH", auth: true });
      toast.success("Booking cancelled");
      setConfirming(false);
      load();
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusy(false);
    }
  }

  async function pay() {
    setBusy(true);
    try {
      const res = await api(`/api/payments/init/${id}`, { method: "POST", auth: true });
      window.location.href = res.data.url;
    } catch (e) {
      toast.error(e.message);
      setBusy(false);
    }
  }

  if (error) return <p className="rounded-lg border border-dashed p-8 text-center">{error}</p>;
  if (!booking) return <Skeleton className="h-96 rounded-xl" />;

  const b = booking;
  const pkg = b.packageSnapshot || {};
  const isCustomer = session?.user?.role === "customer";
  const reached = (step) => b.statusHistory?.find((h) => h.status === step);

  const info = [
    ["Event type", b.eventType],
    ["Event date", formatDate(b.eventDate)],
    ["Location", b.location],
    ["Guests", b.guestCount],
    ["Customer", `${b.customerName} (${b.customerEmail})`],
    ["Special instructions", b.specialInstructions || "None"],
  ];

  return (
    <div className="space-y-6">
      <Link href={backHref} className="text-sm text-muted-foreground hover:text-foreground">
        ← Back to bookings
      </Link>

      <div className="flex flex-wrap items-center gap-3">
        <h1 className="font-serif text-3xl font-bold">{pkg.name}</h1>
        <StatusBadge status={b.status} />
        <StatusBadge status={b.paymentStatus} type="payment" />
      </div>

      <section className="rounded-xl border bg-card p-5">
        <h2 className="font-serif text-xl font-bold">Progress</h2>
        {["rejected", "cancelled"].includes(b.status) ? (
          <p className="mt-3 text-sm text-muted-foreground">This booking was {b.status}.</p>
        ) : (
          <ol className="mt-4 grid gap-3 sm:grid-cols-5">
            {STEPS.map((step) => (
              <li
                key={step}
                className={`border-t-4 pt-2 text-sm ${reached(step) ? "border-primary font-semibold" : "border-muted text-muted-foreground"}`}
              >
                {label(step)}
                {reached(step) && (
                  <span className="block text-xs font-normal text-muted-foreground">
                    {formatDate(reached(step).at)}
                  </span>
                )}
              </li>
            ))}
          </ol>
        )}
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <section className="rounded-xl border bg-card p-5">
            <h2 className="font-serif text-xl font-bold">Event details</h2>
            <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
              {info.map(([term, value]) => (
                <div key={term} className="min-w-0 break-words">
                  <dt className="text-muted-foreground">{term}</dt>
                  <dd className="font-medium">{value}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="rounded-xl border bg-card p-5">
            <h2 className="font-serif text-xl font-bold">Included menu</h2>
            <p className="text-sm text-muted-foreground">
              {pkg.category}
              {pkg.businessName ? ` · by ${pkg.businessName}` : ""}
            </p>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {(pkg.menuItems || []).map((m) => (
                <li key={m.name} className="rounded-lg border p-3 text-sm">
                  <p className="font-medium">{m.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {m.category}
                    {m.description ? ` · ${m.description}` : ""}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <aside className="h-fit space-y-3 rounded-xl border bg-card p-5 text-sm">
          <h2 className="font-serif text-xl font-bold">Payment</h2>
          <p className="flex justify-between gap-3">
            <span>Price per person</span>
            <span>{formatPrice(b.pricePerPerson)}</span>
          </p>
          <p className="flex justify-between gap-3">
            <span>Guests</span>
            <span>{b.guestCount}</span>
          </p>
          <p className="flex justify-between gap-3 border-t pt-3 text-lg font-bold text-primary">
            <span>Total</span>
            <span>{formatPrice(b.totalAmount)}</span>
          </p>
          {b.transactionId && (
            <p className="break-all text-xs text-muted-foreground">Transaction ID: {b.transactionId}</p>
          )}
          {isCustomer && b.awaitingPayment && (
            <Button className="w-full" onClick={pay} disabled={busy}>
              {busy ? "Redirecting..." : "Pay now"}
            </Button>
          )}
          {isCustomer && b.status === "pending" && (
            <Button variant="outline" className="w-full" onClick={() => setConfirming(true)}>
              Cancel request
            </Button>
          )}
        </aside>
      </div>

      <ConfirmDialog
        open={confirming}
        title="Cancel this booking request?"
        description="The caterer has not accepted it yet. You can book again anytime."
        confirmLabel="Yes, cancel"
        destructive
        loading={busy}
        onConfirm={cancel}
        onCancel={() => setConfirming(false)}
      />
    </div>
  );
}