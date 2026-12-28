"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatPrice } from "@/components/packages/PackageCard";
import { api } from "@/lib/api";

const STATUS = { initiated: "Pending", success: "Successful", failed: "Failed", cancelled: "Cancelled" };

const formatDate = (d) =>
  d ? new Date(d).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" }) : "-";

const sum = (list, key) => list.reduce((total, item) => total + (item[key] || 0), 0);

export default function ManagerPayments() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    Promise.all([
      api("/api/payments/manager/list", { auth: true }),
      api("/api/bookings/manager/list", { auth: true, query: { scope: "events" } }),
    ])
      .then(([payments, events]) =>
        setData({ transactions: payments.data, awaiting: events.data.filter((b) => b.awaitingPayment) })
      )
      .catch((e) => setError(e.message));
  }, []);

  if (error) return <p className="rounded-lg border border-dashed p-8 text-center">{error}</p>;
  if (!data) return <Skeleton className="h-96 rounded-xl" />;

  const { transactions, awaiting } = data;
  const successful = transactions.filter((t) => t.status === "success");
  const cards = [
    ["Revenue received", formatPrice(sum(successful, "amount"))],
    ["Successful transactions", successful.length],
    ["Pending payments", formatPrice(sum(awaiting, "totalAmount"))],
    ["Events awaiting payment", awaiting.length],
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold">Payments and revenue</h1>
        <p className="text-muted-foreground">Payment records for your bookings.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(([title, value]) => (
          <div key={title} className="rounded-xl border bg-card p-5">
            <p className="text-sm text-muted-foreground">{title}</p>
            <p className="mt-1 text-2xl font-bold text-primary">{value}</p>
          </div>
        ))}
      </div>

      <section className="space-y-3">
        <h2 className="font-serif text-xl font-bold">Awaiting customer payment</h2>
        {awaiting.length === 0 ? (
          <p className="rounded-lg border border-dashed p-6 text-center text-muted-foreground">No unpaid completed events.</p>
        ) : (
          <ul className="divide-y rounded-xl border bg-card">
            {awaiting.map((b) => (
              <li key={b._id} className="flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
                <span>
                  <span className="font-medium">{b.customerName}</span> · {b.packageSnapshot?.name}
                </span>
                <span className="flex items-center gap-3">
                  <span className="font-semibold">{formatPrice(b.totalAmount)}</span>
                  <Link href={`/dashboard/manager/bookings/${b._id}`} className={buttonVariants({ variant: "outline", size: "sm" })}>
                    View booking
                  </Link>
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-xl font-bold">Transactions</h2>
        {transactions.length === 0 ? (
          <p className="rounded-lg border border-dashed p-6 text-center text-muted-foreground">No transactions yet.</p>
        ) : (
          <div className="overflow-x-auto rounded-xl border bg-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Customer</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Method</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {transactions.map((t) => (
                  <TableRow key={t.tranId}>
                    <TableCell className="font-medium">{t.customerName}</TableCell>
                    <TableCell>{formatPrice(t.amount)}</TableCell>
                    <TableCell>{t.cardType || "SSLCommerz"}</TableCell>
                    <TableCell>{STATUS[t.status] || t.status}</TableCell>
                    <TableCell className="text-right">
                      <Button variant="outline" size="sm" onClick={() => setSelected(t)}>
                        Details
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </section>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" role="dialog" aria-modal="true">
          <div className="w-full max-w-md space-y-4 rounded-xl bg-background p-6 shadow-lg">
            <h2 className="font-serif text-xl font-bold">Transaction details</h2>
            <dl className="space-y-2 text-sm">
              {[
                ["Transaction ID", selected.tranId],
                ["Bank transaction ID", selected.bankTranId || "-"],
                ["Customer", selected.customerName],
                ["Package", selected.packageName || "-"],
                ["Amount", formatPrice(selected.amount)],
                ["Method", selected.cardType || "SSLCommerz"],
                ["Status", STATUS[selected.status] || selected.status],
                ["Created", formatDate(selected.createdAt)],
                ["Paid", formatDate(selected.paidAt)],
              ].map(([term, value]) => (
                <div key={term} className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">{term}</dt>
                  <dd className="min-w-0 break-all text-right font-medium">{value}</dd>
                </div>
              ))}
            </dl>
            <Button variant="outline" className="w-full" onClick={() => setSelected(null)}>
              Close
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}