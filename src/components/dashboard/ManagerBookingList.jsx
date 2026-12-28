"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import ConfirmDialog from "@/components/dashboard/ConfirmDialog";
import StatusBadge from "@/components/dashboard/StatusBadge";
import { formatPrice } from "@/components/packages/PackageCard";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";

const EVENT_TABS = {
  All: null,
  Upcoming: ["confirmed", "preparation"],
  Ongoing: ["in_progress"],
  Completed: ["completed"],
};

const NEXT_STEP = {
  confirmed: "Start preparation",
  preparation: "Mark in progress",
  in_progress: "Mark completed",
};

const formatDate = (d) =>
  new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

export default function ManagerBookingList({ scope }) {
  const isEvents = scope === "events";
  const [tab, setTab] = useState("All");
  const [bookings, setBookings] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState(null); // { kind: "reject" | "progress", booking }

  const load = useCallback(() => {
    api("/api/bookings/manager/list", { auth: true, query: { scope } })
      .then((res) => setBookings(res.data))
      .catch((e) => setError(e.message));
  }, [scope]);

  useEffect(load, [load]);

  async function update(path, body, message) {
    setBusy(true);
    try {
      await api(path, { method: "PATCH", auth: true, body });
      toast.success(message);
      setConfirm(null);
      load();
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusy(false);
    }
  }

  const decide = (b, action) =>
    update(`/api/bookings/${b._id}/decision`, { action }, action === "accept" ? "Booking accepted" : "Booking rejected");

  function handleConfirm() {
    if (confirm.kind === "reject") decide(confirm.booking, "reject");
    else update(`/api/bookings/${confirm.booking._id}/progress`, undefined, "Event progress updated");
  }

  const statuses = isEvents ? EVENT_TABS[tab] : null;
  const list = (bookings || []).filter((b) => !statuses || statuses.includes(b.status));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold">{isEvents ? "Events" : "Booking requests"}</h1>
        <p className="text-muted-foreground">
          {isEvents ? "Move your confirmed events forward step by step." : "Review and answer new requests."}
        </p>
      </div>

      {isEvents && (
        <div className="flex flex-wrap gap-2">
          {Object.keys(EVENT_TABS).map((name) => (
            <button
              key={name}
              onClick={() => setTab(name)}
              className={cn(
                "rounded-md border px-4 py-1.5 text-sm font-medium",
                tab === name ? "bg-primary text-primary-foreground" : "bg-card text-muted-foreground"
              )}
            >
              {name}
            </button>
          ))}
        </div>
      )}

      {error ? (
        <p className="rounded-lg border border-dashed p-8 text-center text-muted-foreground">{error}</p>
      ) : !bookings ? (
        <Skeleton className="h-64 rounded-xl" />
      ) : list.length === 0 ? (
        <p className="rounded-lg border border-dashed p-10 text-center text-muted-foreground">Nothing here yet.</p>
      ) : (
        <div className="space-y-4">
          {list.map((b) => (
            <Card key={b._id}>
              <CardContent className="flex flex-col gap-4 md:flex-row md:justify-between">
                <div className="min-w-0 space-y-1 text-sm">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-serif text-lg font-semibold">{b.packageSnapshot?.name}</h3>
                    <StatusBadge status={b.status} />
                    {b.status === "completed" && <StatusBadge status={b.paymentStatus} type="payment" />}
                  </div>
                  <p className="font-medium">{b.customerName}</p>
                  <p className="text-muted-foreground">
                    {b.eventType} · {formatDate(b.eventDate)} · {b.guestCount} guests
                  </p>
                  <p className="break-words text-muted-foreground">{b.location}</p>
                  {b.awaitingPayment && <p className="text-muted-foreground">Waiting for the customer to pay.</p>}
                </div>

                <div className="flex shrink-0 flex-col gap-3 md:items-end">
                  <p className="text-xl font-bold text-primary">{formatPrice(b.totalAmount)}</p>
                  <div className="flex flex-wrap gap-2">
                    <Link
                      href={`/dashboard/manager/bookings/${b._id}`}
                      className={buttonVariants({ variant: "outline", size: "sm" })}
                    >
                      View details
                    </Link>
                    {b.status === "pending" && (
                      <>
                        <Button size="sm" onClick={() => decide(b, "accept")} disabled={busy}>
                          Accept
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setConfirm({ kind: "reject", booking: b })}
                          disabled={busy}
                        >
                          Reject
                        </Button>
                      </>
                    )}
                    {NEXT_STEP[b.status] && (
                      <Button size="sm" onClick={() => setConfirm({ kind: "progress", booking: b })} disabled={busy}>
                        {NEXT_STEP[b.status]}
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(confirm)}
        title={confirm?.kind === "reject" ? "Reject this request?" : "Update event progress?"}
        description={
          confirm?.kind === "reject"
            ? "The customer will see the request as rejected. This cannot be undone."
            : "You cannot go back to a previous step."
        }
        confirmLabel={confirm?.kind === "reject" ? "Reject" : "Yes, update"}
        destructive={confirm?.kind === "reject"}
        loading={busy}
        onConfirm={handleConfirm}
        onCancel={() => setConfirm(null)}
      />
    </div>
  );
}