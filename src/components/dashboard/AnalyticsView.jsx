"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  AlertCircle,
  CalendarCheck,
  CheckCircle2,
  ClipboardList,
  Package,
  ThumbsUp,
  UserCog,
  Users,
  Wallet,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPrice } from "@/components/packages/PackageCard";
import { api } from "@/lib/api";

const COLORS = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"];
const prettyStatus = (s) => String(s).replace(/[_-]/g, " ").replace(/^\w/, (c) => c.toUpperCase());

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

function Empty({ text }) {
  return <p className="py-12 text-center text-sm text-muted-foreground">{text}</p>;
}

// role: "manager" | "admin"
export default function AnalyticsView({ role, title, subtitle, bookingsHref }) {
  const [data, setData] = useState(null);
  const [packageCount, setPackageCount] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/api/analytics/overview", { auth: true })
      .then((res) => setData(res.data))
      .catch((e) => setError(e.message));

    const packagesPath = role === "admin" ? "/api/packages/admin/all" : "/api/packages/manager/mine";
    api(packagesPath, { auth: true })
      .then((res) => setPackageCount(res.data.length))
      .catch(() => setPackageCount(null));
  }, [role]);

  const statusData = (data?.statusDistribution || []).map((s) => ({ name: prettyStatus(s.status), value: s.count }));

  const countOf = (...statuses) =>
    (data?.statusDistribution || [])
      .filter((s) => statuses.includes(s.status))
      .reduce((total, s) => total + s.count, 0);

  const userCount = (r) => data?.userCounts?.find((u) => u.role === r)?.count ?? 0;
  const packagesValue = packageCount ?? "-";

  const cards = data
    ? role === "admin"
      ? [
          { icon: Users, label: "Registered customers", value: userCount("customer") },
          { icon: UserCog, label: "Catering managers", value: userCount("manager") },
          { icon: Package, label: "Catering packages", value: packagesValue },
          { icon: ClipboardList, label: "Total bookings", value: data.totals.totalBookings },
          { icon: CheckCircle2, label: "Completed events", value: countOf("completed") },
          { icon: Wallet, label: "Total revenue received", value: formatPrice(data.totals.totalRevenue), hint: "Paid bookings only" },
        ]
      : [
          { icon: Package, label: "Total packages", value: packagesValue },
          { icon: ClipboardList, label: "Total booking requests", value: data.totals.totalBookings },
          {
            icon: ThumbsUp,
            label: "Confirmed bookings",
            value: countOf("confirmed", "preparation", "in_progress"),
            hint: "Accepted, not completed yet",
          },
          { icon: CheckCircle2, label: "Completed events", value: countOf("completed") },
          { icon: Wallet, label: "Total revenue", value: formatPrice(data.totals.totalRevenue), hint: "Paid bookings only" },
          {
            icon: AlertCircle,
            label: "Awaiting payment",
            value: data.awaitingPayment.count,
            hint: data.awaitingPayment.count ? `${formatPrice(data.awaitingPayment.amount)} pending` : "Nothing pending",
          },
        ]
    : [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold">{title}</h1>
        <p className="text-muted-foreground">{subtitle}</p>
      </div>

      {error ? (
        <p className="rounded-lg border border-dashed p-8 text-center text-muted-foreground">{error}</p>
      ) : !data ? (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-28 rounded-xl" />
            ))}
          </div>
          <Skeleton className="h-80 rounded-xl" />
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {cards.map((card) => (
              <Stat key={card.label} {...card} />
            ))}
          </div>

          {data.awaitingPayment.count > 0 && bookingsHref && (
            <div className="flex flex-col items-start justify-between gap-3 rounded-lg border border-primary/30 bg-primary/5 p-4 sm:flex-row sm:items-center">
              <p className="text-sm">
                {data.awaitingPayment.count} completed event(s) ({formatPrice(data.awaitingPayment.amount)}) are
                waiting for the customer to pay.
              </p>
              <Link href={bookingsHref} className={buttonVariants({ size: "sm" })}>
                View bookings
              </Link>
            </div>
          )}

          <div className="grid gap-6 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Monthly revenue</CardTitle>
                <CardDescription>Paid bookings over the last 12 months.</CardDescription>
              </CardHeader>
              <CardContent>
                {data.monthlyRevenue.length === 0 ? (
                  <Empty text="No paid bookings yet." />
                ) : (
                  <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={data.monthlyRevenue}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="month" tickLine={false} axisLine={false} fontSize={12} />
                        <YAxis tickLine={false} axisLine={false} fontSize={12} />
                        <Tooltip formatter={(v) => formatPrice(v)} cursor={{ fill: "rgba(0,0,0,0.04)" }} />
                        <Bar dataKey="revenue" name="Revenue" fill="var(--chart-1)" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Booking status</CardTitle>
                <CardDescription>Share of bookings by status.</CardDescription>
              </CardHeader>
              <CardContent>
                {statusData.length === 0 ? (
                  <Empty text="No bookings yet." />
                ) : (
                  <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={statusData} dataKey="value" nameKey="name" innerRadius={50} outerRadius={85} paddingAngle={2}>
                          {statusData.map((_, i) => (
                            <Cell key={i} fill={COLORS[i % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                        <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Most popular packages</CardTitle>
              <CardDescription>Ranked by number of bookings.</CardDescription>
            </CardHeader>
            <CardContent>
              {data.popularPackages.length === 0 ? (
                <Empty text="No bookings yet." />
              ) : (
                <ul className="divide-y">
                  {data.popularPackages.map((p, i) => (
                    <li key={p.packageId} className="flex items-center justify-between gap-4 py-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-accent text-sm font-semibold">
                          {i + 1}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-medium">{p.name}</p>
                          <p className="text-xs text-muted-foreground">{p.category}</p>
                        </div>
                      </div>
                      <div className="shrink-0 text-right text-sm">
                        <p className="font-semibold">{p.bookings} bookings</p>
                        <p className="text-xs text-muted-foreground">{formatPrice(p.revenue)} earned</p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}