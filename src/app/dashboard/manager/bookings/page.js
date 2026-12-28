"use client";

import { useCallback, useEffect, useState } from "react";
import { CalendarDays, Mail, MapPin, StickyNote, Users } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import ConfirmDialog from "@/components/dashboard/ConfirmDialog";
import StatusBadge from "@/components/dashboard/StatusBadge";
import { formatPrice } from "@/components/packages/PackageCard";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";

const TABS = [
  { key: "requests", label: "Requests" },
  { key: "events", label: "Events" },
];

// What the manager's next click does for each event status
const NEXT_STEP = {
  confirmed: "Start preparation",
  preparation: "Mark in progress",
  in_progress: "Mark completed",
};

const formatDate = (d) =>
  new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

export default function ManagerBookings() {
  const [tab, setTab] = useState("requests");
  const [bookings, setBookings] = useState(null);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);
  const [confirm, setConfirm] = useState(null); // { kind: "reject" | "progress", booking }

  const load = useCallback(() => {
    setBookings(null);
    setError("");
    api("/api/bookings/manager/list", { auth: true, query: { scope: tab } })
      .then((res) => setBookings(res.data))
      .catch((e) => setError(e.message));
  }, [tab]);

  useEffect(load, [load]);

  async function run(request, successMessage) {
    setBusyId(request.id);
    try {
      await api(request.path, { method: "PATCH", auth: true, body: request.body });
      toast.success(successMessage);
      setConfirm(null);
      load();
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusyId(null);
    }
  }

  const accept = (b) =>
    run({ id: b._id, path: `/api/bookings/${b._id}/decision`, body: { action: "accept" } }, "Booking accepted");

  const reject = (b) =>
    run({ id: b._id, path: `/api/bookings/${b._id}/decision`, body: { action: "reject" } }, "Booking rejected");

  const advance = (b) => run({ id: b._id, path: `/api/bookings/${b._id}/progress` }, "Event progress updated");

  function handleConfirm() {
    if (!confirm) return;
    if (confirm.kind === "reject") reject(confirm.booking);
    else advance(confirm.booking);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold">Booking requests</h1>
        <p className="text-muted-foreground">Accept new requests and move your events forward step by step.</p>
      </div>

      <div className="inline-flex rounded-lg border bg-card p-1">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={cn(
              "rounded-md px-4 py-1.5 text-sm font-medium transition-colors",
              tab === t.key ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {error ? (
        <p className="rounded-lg border border-dashed p-8 text-center text-muted-foreground">{error}</p>
      ) : !bookings ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-40 rounded-xl" />
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <p className="rounded-lg border border-dashed p-10 text-center text-muted-foreground">
          {tab === "requests" ? "No booking requests right now." : "No accepted events yet."}
        </p>
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => (
            <Card key={b._id}>
              <CardContent className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                <div className="min-w-0 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-serif text-lg font-semibold">{b.packageSnapshot?.name}</h3>
                    <StatusBadge status={b.status} />
                    {b.status === "completed" && <StatusBadge status={b.paymentStatus} type="payment" />}
                  </div>

                  <p className="text-sm">
                    <span className="font-medium">{b.customerName}</span>
                    <span className="ml-2 inline-flex items-center gap-1 text-muted-foreground">
                      <Mail className="size-3" /> {b.customerEmail}
                    </span>
                  </p>
                  <p className="text-sm text-muted-foreground">{b.eventType}</p>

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

                  {b.specialInstructions && (
                    <p className="flex items-start gap-1 rounded-md bg-muted px-3 py-2 text-sm text-muted-foreground">
                      <StickyNote className="mt-0.5 size-4 shrink-0" /> {b.specialInstructions}
                    </p>
                  )}
                </div>

                <div className="flex shrink-0 flex-col gap-3 md:items-end">
                  <div className="md:text-right">
                    <p className="text-xs text-muted-foreground">Total</p>
                    <p className="text-xl font-bold text-primary">{formatPrice(b.totalAmount)}</p>
                  </div>

                  {b.status === "pending" && (
                    <div className="flex gap-2">
                      <Button size="sm" onClick={() => accept(b)} disabled={busyId === b._id}>
                        Accept
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setConfirm({ kind: "reject", booking: b })}
                        disabled={busyId === b._id}
                      >
                        Reject
                      </Button>
                    </div>
                  )}

                  {NEXT_STEP[b.status] && (
                    <Button size="sm" onClick={() => setConfirm({ kind: "progress", booking: b })} disabled={busyId === b._id}>
                      {NEXT_STEP[b.status]}
                    </Button>
                  )}

                  {b.awaitingPayment && (
                    <p className="max-w-48 text-xs text-muted-foreground md:text-right">
                      Waiting for the customer to pay.
                    </p>
                  )}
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
            : `This will ${NEXT_STEP[confirm?.booking?.status]?.toLowerCase()}. You cannot go back to a previous step.`
        }
        confirmLabel={confirm?.kind === "reject" ? "Reject" : "Yes, update"}
        destructive={confirm?.kind === "reject"}
        loading={busyId !== null}
        onConfirm={handleConfirm}
        onCancel={() => setConfirm(null)}
      />
    </div>
  );
}