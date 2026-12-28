"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Wallet } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import StatusBadge from "@/components/dashboard/StatusBadge";
import { formatPrice } from "@/components/packages/PackageCard";
import { api } from "@/lib/api";

const formatDateTime = (d) =>
  d
    ? new Date(d).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })
    : "-";

export default function CustomerPayments() {
  const [payments, setPayments] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/api/bookings/mine", { auth: true })
      .then((res) =>
        setPayments(
          res.data
            .filter((b) => b.paymentStatus === "paid")
            .sort((a, b) => new Date(b.paidAt || 0) - new Date(a.paidAt || 0))
        )
      )
      .catch((e) => setError(e.message));
  }, []);

  const total = (payments || []).reduce((sum, b) => sum + (b.totalAmount || 0), 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold">Payment history</h1>
        <p className="text-muted-foreground">All payments you have completed.</p>
      </div>

      {error ? (
        <p className="rounded-lg border border-dashed p-8 text-center text-muted-foreground">{error}</p>
      ) : !payments ? (
        <Skeleton className="h-64 rounded-xl" />
      ) : payments.length === 0 ? (
        <div className="rounded-lg border border-dashed p-10 text-center">
          <p className="font-medium">No payments yet</p>
          <p className="mt-1 text-sm text-muted-foreground">
            You can pay once a booking is completed.{" "}
            <Link href="/dashboard/customer/bookings" className="font-medium text-primary hover:underline">
              View bookings
            </Link>
          </p>
        </div>
      ) : (
        <>
          <Card className="max-w-sm">
            <CardContent className="flex items-center gap-4">
              <span className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Wallet className="size-6" />
              </span>
              <div>
                <p className="text-sm text-muted-foreground">Total paid</p>
                <p className="text-2xl font-bold">{formatPrice(total)}</p>
              </div>
            </CardContent>
          </Card>

          <div className="overflow-x-auto rounded-xl border bg-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Paid on</TableHead>
                  <TableHead>Package</TableHead>
                  <TableHead>Transaction ID</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {payments.map((b) => (
                  <TableRow key={b._id}>
                    <TableCell className="whitespace-nowrap">{formatDateTime(b.paidAt)}</TableCell>
                    <TableCell className="font-medium">{b.packageSnapshot?.name}</TableCell>
                    <TableCell className="font-mono text-xs">{b.transactionId || "-"}</TableCell>
                    <TableCell className="font-semibold">{formatPrice(b.totalAmount)}</TableCell>
                    <TableCell>
                      <StatusBadge status="paid" type="payment" />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </>
      )}
    </div>
  );
}