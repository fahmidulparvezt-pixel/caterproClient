"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { formatPrice } from "@/components/packages/PackageCard";
import { api } from "@/lib/api";
import { useSession } from "@/lib/auth-client";

const EVENT_TYPES = ["Wedding", "Birthday", "Corporate Event", "Engagement", "Anniversary", "Family Gathering", "Other"];

const selectClass =
  "h-9 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring";

// YYYY-MM-DD for tomorrow in the user's local time
function tomorrowString() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export default function BookingForm({ pkg }) {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const user = session?.user;
  const role = user?.role || "customer";

  const [form, setForm] = useState({
    eventType: EVENT_TYPES[0],
    eventDate: "",
    location: "",
    guestCount: String(pkg.minGuests),
    specialInstructions: "",
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));
  const guests = parseInt(form.guestCount) || 0;
  const total = guests * pkg.pricePerPerson;

  function validate() {
    const next = {};
    if (!form.eventDate) next.eventDate = "Choose an event date";
    else if (form.eventDate < tomorrowString()) next.eventDate = "Event date must be in the future";
    if (form.location.trim().length < 5) next.location = "Enter the event address (at least 5 characters)";
    if (!Number.isInteger(guests) || guests < pkg.minGuests)
      next.guestCount = `Minimum ${pkg.minGuests} guests required`;
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      await api("/api/bookings", {
        method: "POST",
        auth: true,
        body: {
          packageId: String(pkg._id),
          eventType: form.eventType,
          eventDate: form.eventDate,
          location: form.location.trim(),
          guestCount: guests,
          specialInstructions: form.specialInstructions.trim(),
        },
      });
      toast.success("Booking request sent! The caterer will review it.");
      router.push("/dashboard/customer/bookings");
    } catch (err) {
      toast.error(err.message);
      setLoading(false);
    }
  }

  if (isPending) return <Skeleton className="h-96 rounded-xl" />;

  if (!user) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Book this package</CardTitle>
          <CardDescription>Log in to send a booking request.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          <Link href={`/login?redirect=/packages/${pkg._id}`} className={buttonVariants()}>
            Login to book
          </Link>
          <Link href="/register" className={buttonVariants({ variant: "outline" })}>
            Create an account
          </Link>
        </CardContent>
      </Card>
    );
  }

  if (role !== "customer") {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Booking unavailable</CardTitle>
          <CardDescription>Only customer accounts can book catering packages.</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Book this package</CardTitle>
        <CardDescription>
          {formatPrice(pkg.pricePerPerson)} per person, minimum {pkg.minGuests} guests.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="space-y-2">
            <Label htmlFor="eventType">Event type</Label>
            <select id="eventType" className={selectClass} value={form.eventType} onChange={set("eventType")}>
              {EVENT_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="eventDate">Event date</Label>
            <Input
              id="eventDate"
              type="date"
              min={tomorrowString()}
              value={form.eventDate}
              onChange={set("eventDate")}
              aria-invalid={Boolean(errors.eventDate)}
            />
            {errors.eventDate && <p className="text-xs text-destructive">{errors.eventDate}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="location">Event address</Label>
            <Input
              id="location"
              value={form.location}
              onChange={set("location")}
              placeholder="House, road, area, city"
              aria-invalid={Boolean(errors.location)}
            />
            {errors.location && <p className="text-xs text-destructive">{errors.location}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="guestCount">Number of guests</Label>
            <Input
              id="guestCount"
              type="number"
              min={pkg.minGuests}
              value={form.guestCount}
              onChange={set("guestCount")}
              aria-invalid={Boolean(errors.guestCount)}
            />
            {errors.guestCount && <p className="text-xs text-destructive">{errors.guestCount}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="specialInstructions">Special instructions (optional)</Label>
            <Textarea
              id="specialInstructions"
              rows={3}
              maxLength={1000}
              value={form.specialInstructions}
              onChange={set("specialInstructions")}
              placeholder="Allergies, timing, setup notes..."
            />
          </div>

          <div className="flex items-center justify-between rounded-lg bg-accent px-4 py-3">
            <span className="text-sm font-medium">Estimated total</span>
            <span className="text-xl font-bold text-primary">{formatPrice(total)}</span>
          </div>
          <p className="text-xs text-muted-foreground">
            The final amount is calculated by the server. You pay online after the event is completed.
          </p>

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Sending request..." : "Send booking request"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}