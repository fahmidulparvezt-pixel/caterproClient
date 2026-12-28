"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { AlertCircle, CheckCircle2, Wallet } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPrice } from "@/components/packages/PackageCard";
import { api } from "@/lib/api";
import { useSession } from "@/lib/auth-client";

const prettyStatus = (s) => String(s).replace(/[_-]/g, " ").replace(/^\w/, (c) => c.toUpperCase());

function Stat({ icon: Icon, label, value, hint }) {
  return (
    <Card>
      <CardContent className="flex items-center gap-4">
        <span className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Icon className="size-6" />
        </span>
        <div>
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="text-2xl font-bold">{value}</p>
          {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
        </div>
      </CardContent>
    </Card>
  );
}

export default function CustomerOverview() {
  const { data: session } = useSession();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/api/analytics/customer", { auth: true })
      .then((res) => setData(res.data))
      .catch((e) => setError(e.message));
  }, []);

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
        <div className="grid gap-4 sm:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <Stat icon={Wallet} label="Total spent" value={formatPrice(data.spent.total)} />
            <Stat icon={CheckCircle2} label="Paid bookings" value={data.spent.count} />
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
              <CardTitle>Bookings by status</CardTitle>
              <CardDescription>How your bookings are progressing.</CardDescription>
            </CardHeader>
            <CardContent>
              {chart.length === 0 ? (
                <p className="py-10 text-center text-sm text-muted-foreground">
                  No bookings yet.{" "}
                  <Link href="/packages" className="font-medium text-primary hover:underline">
                    Browse packages
                  </Link>
                </p>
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