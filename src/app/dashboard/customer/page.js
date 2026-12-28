"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { AlertCircle, CalendarCheck, CheckCircle2, Clock, ThumbsUp, Wallet } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import StatusBadge from "@/components/dashboard/StatusBadge";
import { formatPrice } from "@/components/packages/PackageCard";
import { api } from "@/lib/api";
import { useSession } from "@/lib/auth-client";

const prettyStatus = (s) => String(s).replace(/[_-]/g, " ").replace(/^\w/, (c) => c.toUpperCase());
const formatDate = (d) =>
  new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

function Stat({ icon: Icon, label, value, hint }) {
  return (
    <Card>
      <CardContent className="flex items-center gap-4">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Icon className="size-6" />
        </span>
        <div className="min-w-0">
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="truncate text-2xl font-bold">{value}</p>
          {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
        </div>
      </CardContent>
    </Card>
  );
}

export default function CustomerOverview() {
  const { data: session } = useSession();
  const [data, setData] = useState(null);
  const [recent, setRecent] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([
      api("/api/analytics/customer", { auth: true }),
      api("/api/bookings/mine", { auth: true }),
    ])
      .then(([stats, bookings]) => {
        setData(stats.data);
        setRecent(
          [...bookings.data].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5)
        );
      })
      .catch((e) => setError(e.message));
  }, []);

  const count = (...statuses) =>
    (data?.statusDistribution || [])
      .filter((s) => statuses.includes(s.status))
      .reduce((total, s) => total + s.count, 0);

  const total = (data?.statusDistribution || []).reduce((sum, s) => sum + s.count, 0);
  const chart = (data?.statusDistribution || []).map((s) => ({ status: prettyStatus(s.status), count: s.count }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold">Hello, {session?.user?.name?.split(" ")[0] || "there"}</h1>
        <p className="text-muted-foreground">Here is a summary of your catering bookings.</p>
      </div>

      {error ? (
        <p className="rounded-lg border border-dashed p-8 text-center text-muted-foreground">{error}</p>
      ) : !data ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Stat icon={CalendarCheck} label="Total bookings" value={total} />
            <Stat icon={Clock} label="Pending requests" value={count("pending")} />
            <Stat
              icon={ThumbsUp}
              label="Confirmed bookings"
              value={count("confirmed", "preparation", "in_progress")}
              hint="Accepted, not completed yet"
            />
            <Stat icon={CheckCircle2} label="Completed events" value={count("completed")} />
            <Stat icon={Wallet} label="Total amount paid" value={formatPrice(data.spent.total)} />
            <Stat
              icon={AlertCircle}
              label="Awaiting payment"
              value={data.awaitingPayment.count}
              hint={data.awaitingPayment.count ? `${formatPrice(data.awaitingPayment.amount)} due` : "Nothing due"}
            />
          </div>

          {data.awaitingPayment.count > 0 && (
            <div className="flex flex-col items-start justify-between gap-3 rounded-lg border border-primary/30 bg-primary/5 p-4 sm:flex-row sm:items-center">
              <p className="text-sm">
                You have completed events waiting for payment. Please pay to close the booking.
              </p>
              <Link href="/dashboard/customer/bookings" className={buttonVariants({ size: "sm" })}>
                Go to bookings
              </Link>
            </div>
          )}

          <Card>
            <CardHeader>
              <CardTitle>Recent bookings</CardTitle>
              <CardDescription>Your latest booking requests.</CardDescription>
            </CardHeader>
            <CardContent>
              {recent.length === 0 ? (
                <p className="py-8 text-center text-sm text-muted-foreground">
                  No bookings yet.{" "}
                  <Link href="/packages" className="font-medium text-primary hover:underline">
                    Browse packages
                  </Link>
                </p>
              ) : (
                <ul className="divide-y">
                  {recent.map((b) => (
                    <li key={b._id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                      <div className="min-w-0">
                        <p className="truncate font-medium">{b.packageSnapshot?.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {formatDate(b.eventDate)} · {b.guestCount} guests · {formatPrice(b.totalAmount)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <StatusBadge status={b.status} />
                        <Link
                          href={`/dashboard/customer/bookings/${b._id}`}
                          className={buttonVariants({ variant: "outline", size: "sm" })}
                        >
                          View
                        </Link>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Bookings by status</CardTitle>
              <CardDescription>How your bookings are progressing.</CardDescription>
            </CardHeader>
            <CardContent>
              {chart.length === 0 ? (
                <p className="py-10 text-center text-sm text-muted-foreground">No bookings yet.</p>
              ) : (
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chart}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="status" tickLine={false} axisLine={false} fontSize={12} />
                      <YAxis allowDecimals={false} tickLine={false} axisLine={false} fontSize={12} />
                      <Tooltip cursor={{ fill: "rgba(0,0,0,0.04)" }} />
                      <Bar dataKey="count" name="Bookings" fill="var(--chart-1)" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}