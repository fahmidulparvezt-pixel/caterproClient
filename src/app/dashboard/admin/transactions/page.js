"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Search, Wallet } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatPrice } from "@/components/packages/PackageCard";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";

const STATUSES = ["success", "initiated", "failed", "cancelled"];

const BADGE = {
  success: "border-green-300 bg-green-50 text-green-700",
  initiated: "border-amber-300 bg-amber-50 text-amber-700",
  failed: "border-red-300 bg-red-50 text-red-700",
  cancelled: "border-gray-300 bg-gray-50 text-gray-600",
};

const selectClass =
  "h-9 rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring";

const formatDateTime = (d) =>
  new Date(d).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

export default function AdminTransactions() {
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [page, setPage] = useState(1);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  // Any filter change goes back to page 1
  const onFilter = (setter) => (e) => {
    setter(e.target.value);
    setPage(1);
  };

  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(
      () => {
        setResult(null);
        setError("");
        api("/api/admin/transactions", {
          auth: true,
          query: {
            q: q.trim(),
            status,
            from,
            to: to ? `${to}T23:59:59` : "",
            page,
            limit: 10,
          },
        })
          .then((res) => !cancelled && setResult(res))
          .catch((e) => !cancelled && setError(e.message));
      },
      q ? 350 : 0
    );
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [q, status, from, to, page]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold">Transactions</h1>
        <p className="text-muted-foreground">Every payment attempt made through SSLCommerz.</p>
      </div>

      <div className="flex flex-wrap items-end gap-3">
        <div className="relative w-full max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={q}
            onChange={onFilter(setQ)}
            placeholder="Transaction ID or customer..."
            className="pl-9"
            aria-label="Search transactions"
          />
        </div>
        <select className={selectClass} value={status} onChange={onFilter(setStatus)} aria-label="Status">
          <option value="">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s.replace(/^\w/, (c) => c.toUpperCase())}
            </option>
          ))}
        </select>
        <label className="flex items-center gap-2 text-sm text-muted-foreground">
          From
          <Input type="date" value={from} onChange={onFilter(setFrom)} className="w-40" />
        </label>
        <label className="flex items-center gap-2 text-sm text-muted-foreground">
          To
          <Input type="date" value={to} onChange={onFilter(setTo)} className="w-40" />
        </label>
      </div>

      {error ? (
        <p className="rounded-lg border border-dashed p-8 text-center text-muted-foreground">{error}</p>
      ) : !result ? (
        <Skeleton className="h-64 rounded-xl" />
      ) : (
        <>
          <Card className="max-w-sm">
            <CardContent className="flex items-center gap-4">
              <span className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Wallet className="size-6" />
              </span>
              <div>
                <p className="text-sm text-muted-foreground">Successful payments (this filter)</p>
                <p className="text-2xl font-bold">{formatPrice(result.meta.successAmount)}</p>
              </div>
            </CardContent>
          </Card>

          {result.data.length === 0 ? (
            <p className="rounded-lg border border-dashed p-10 text-center text-muted-foreground">
              No transactions found.
            </p>
          ) : (
            <div className="overflow-x-auto rounded-xl border bg-card">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Transaction ID</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Method</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {result.data.map((t) => (
                    <TableRow key={t._id}>
                      <TableCell className="whitespace-nowrap">{formatDateTime(t.createdAt)}</TableCell>
                      <TableCell className="font-mono text-xs">{t.tranId}</TableCell>
                      <TableCell>{t.customerName || "-"}</TableCell>
                      <TableCell className="font-semibold">{formatPrice(t.amount)}</TableCell>
                      <TableCell>{t.cardType || "-"}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className={cn("capitalize", BADGE[t.status])}>
                          {t.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}

          {result.meta.totalPages > 1 && (
            <div className="flex items-center justify-center gap-2">
              <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                <ChevronLeft className="size-4" />
                Prev
              </Button>
              <span className="px-3 text-sm text-muted-foreground">
                Page {result.meta.page} of {result.meta.totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= result.meta.totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
                <ChevronRight className="size-4" />
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}