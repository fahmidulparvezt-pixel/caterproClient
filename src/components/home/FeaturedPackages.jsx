"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import PackageCard from "@/components/packages/PackageCard";
import { api } from "@/lib/api";

export default function FeaturedPackages() {
  const [packages, setPackages] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/api/packages/featured")
      .then((res) => setPackages(res.data))
      .catch((e) => setError(e.message));
  }, []);

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mb-8 flex items-end justify-between gap-4">
        <div>
          <h2 className="font-serif text-3xl font-bold">Featured packages</h2>
          <p className="mt-1 text-muted-foreground">Popular choices picked for you.</p>
        </div>
        <Link href="/packages" className={buttonVariants({ variant: "outline" })}>
          View all
        </Link>
      </div>

      {error ? (
        <p className="rounded-lg border border-dashed p-8 text-center text-muted-foreground">{error}</p>
      ) : !packages ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-96 rounded-xl" />
          ))}
        </div>
      ) : packages.length === 0 ? (
        <p className="rounded-lg border border-dashed p-8 text-center text-muted-foreground">
          No packages available yet. Please check back soon.
        </p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {packages.map((pkg, i) => (
            <motion.div
              key={pkg._id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.08 }}
            >
              <PackageCard pkg={pkg} />
            </motion.div>
          ))}
        </div>
      )}
    </section>
  );
}