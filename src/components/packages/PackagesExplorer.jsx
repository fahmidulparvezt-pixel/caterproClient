"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import PackageCard from "@/components/packages/PackageCard";
import { api } from "@/lib/api";

const selectClass =
  "h-9 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring";

export default function PackagesExplorer() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const q = params.get("q") || "";
  const category = params.get("category") || "";
  const minPrice = params.get("minPrice") || "";
  const maxPrice = params.get("maxPrice") || "";
  const sort = params.get("sort") || "newest";
  const page = Math.max(1, parseInt(params.get("page")) || 1);

  const [text, setText] = useState(q);
  const [min, setMin] = useState(minPrice);
  const [max, setMax] = useState(maxPrice);
  const [categories, setCategories] = useState([]);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  // Update the URL query (the URL is the single source of truth for filters)
  function update(changes) {
    const next = new URLSearchParams(params.toString());
    Object.entries(changes).forEach(([key, value]) => {
      if (value === "" || value == null || (key === "page" && value === 1) || (key === "sort" && value === "newest")) {
        next.delete(key);
      } else {
        next.set(key, String(value));
      }
    });
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  // Keep inputs in sync when the URL changes (e.g. Clear filters)
  useEffect(() => setText(q), [q]);
  useEffect(() => setMin(minPrice), [minPrice]);
  useEffect(() => setMax(maxPrice), [maxPrice]);

  // Debounced search
  useEffect(() => {
    if (text === q) return;
    const t = setTimeout(() => update({ q: text.trim(), page: 1 }), 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  useEffect(() => {
    api("/api/categories")
      .then((res) => setCategories(res.data))
      .catch(() => {});
  }, []);

  const queryKey = params.toString();
  useEffect(() => {
    let cancelled = false;
    setResult(null);
    setError("");
    api("/api/packages", { query: { q, category, minPrice, maxPrice, sort, page, limit: 9 } })
      .then((res) => !cancelled && setResult(res))
      .catch((e) => !cancelled && setError(e.message));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queryKey]);

  const hasFilters = q || category || minPrice || maxPrice || sort !== "newest";

  function clearAll() {
    router.replace(pathname, { scroll: false });
  }

  function applyPrice(e) {
    e.preventDefault();
    update({ minPrice: min, maxPrice: max, page: 1 });
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="font-serif text-3xl font-bold sm:text-4xl">Catering packages</h1>
        <p className="mt-1 text-muted-foreground">Search and compare packages for your event.</p>
      </div>

      {/* Filters */}
      <div className="mb-8 grid gap-4 rounded-xl border bg-card p-4 md:grid-cols-2 lg:grid-cols-4">
        <div className="relative md:col-span-2 lg:col-span-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Search packages..."
            className="pl-9"
            aria-label="Search packages"
          />
        </div>

        <select
          className={selectClass}
          value={category}
          onChange={(e) => update({ category: e.target.value, page: 1 })}
          aria-label="Category"
        >
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c._id} value={c.name}>
              {c.name}
            </option>
          ))}
        </select>

        <select
          className={selectClass}
          value={sort}
          onChange={(e) => update({ sort: e.target.value, page: 1 })}
          aria-label="Sort"
        >
          <option value="newest">Newest first</option>
          <option value="price_asc">Price: low to high</option>
          <option value="price_desc">Price: high to low</option>
        </select>

        <form onSubmit={applyPrice} className="flex items-center gap-2">
          <Input
            type="number"
            min="0"
            value={min}
            onChange={(e) => setMin(e.target.value)}
            placeholder="Min ৳"
            aria-label="Minimum price"
          />
          <Input
            type="number"
            min="0"
            value={max}
            onChange={(e) => setMax(e.target.value)}
            placeholder="Max ৳"
            aria-label="Maximum price"
          />
          <Button type="submit" variant="outline">
            Apply
          </Button>
        </form>
      </div>

      {hasFilters && (
        <div className="mb-6">
          <Button variant="ghost" size="sm" onClick={clearAll}>
            <X className="size-4" />
            Clear filters
          </Button>
        </div>
      )}

      {/* Results */}
      {error ? (
        <p className="rounded-lg border border-dashed p-10 text-center text-muted-foreground">{error}</p>
      ) : !result ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-96 rounded-xl" />
          ))}
        </div>
      ) : result.data.length === 0 ? (
        <div className="rounded-lg border border-dashed p-10 text-center">
          <p className="font-medium">No packages found</p>
          <p className="mt-1 text-sm text-muted-foreground">Try changing your search or filters.</p>
        </div>
      ) : (
        <>
          <p className="mb-4 text-sm text-muted-foreground">
            Showing {result.data.length} of {result.total} packages
          </p>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {result.data.map((pkg) => (
              <PackageCard key={pkg._id} pkg={pkg} />
            ))}
          </div>

          {result.pages > 1 && (
            <div className="mt-10 flex items-center justify-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => update({ page: page - 1 })}
              >
                <ChevronLeft className="size-4" />
                Prev
              </Button>
              <span className="px-3 text-sm text-muted-foreground">
                Page {result.page} of {result.pages}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= result.pages}
                onClick={() => update({ page: page + 1 })}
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