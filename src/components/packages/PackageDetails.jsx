"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, MapPin, Phone, Store, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import BookingForm from "@/components/packages/BookingForm";
import { formatPrice } from "@/components/packages/PackageCard";
import { api } from "@/lib/api";

const MENU_ORDER = ["Appetizer", "Main Course", "Side Dish", "Dessert", "Beverage"];

export default function PackageDetails({ id }) {
  const [pkg, setPkg] = useState(null);
  const [error, setError] = useState(null);
  const [activeImage, setActiveImage] = useState("");

  useEffect(() => {
    api(`/api/packages/${id}`)
      .then((res) => {
        setPkg(res.data);
        setActiveImage(res.data.image);
      })
      .catch((e) => setError(e));
  }, [id]);

  if (error) {
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center">
        <h1 className="font-serif text-2xl font-bold">
          {error.status === 404 ? "Package not found" : "Something went wrong"}
        </h1>
        <p className="mt-2 text-muted-foreground">
          {error.status === 404 ? "This package does not exist or is no longer available." : error.message}
        </p>
        <Link href="/packages" className={buttonVariants({ className: "mt-6" })}>
          Browse packages
        </Link>
      </div>
    );
  }

  if (!pkg) {
    return (
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-3 lg:px-8">
        <div className="space-y-4 lg:col-span-2">
          <Skeleton className="aspect-video w-full rounded-xl" />
          <Skeleton className="h-8 w-2/3" />
          <Skeleton className="h-24 w-full" />
        </div>
        <Skeleton className="h-96 rounded-xl" />
      </div>
    );
  }

  const images = [pkg.image, ...(pkg.gallery || [])].filter(Boolean);
  const grouped = MENU_ORDER.map((cat) => ({
    cat,
    items: (pkg.menuItems || []).filter((m) => m.category === cat),
  })).filter((g) => g.items.length > 0);
  const caterer = pkg.manager || {};

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Link href="/packages" className="mb-6 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" />
        All packages
      </Link>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="space-y-8 lg:col-span-2">
          {/* Gallery */}
          <div className="space-y-3">
            <div className="aspect-video overflow-hidden rounded-xl bg-muted">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={activeImage} alt={pkg.name} className="size-full object-cover" />
            </div>
            {images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto">
                {images.map((src) => (
                  <button
                    key={src}
                    onClick={() => setActiveImage(src)}
                    className={`size-20 shrink-0 overflow-hidden rounded-lg border-2 ${
                      src === activeImage ? "border-primary" : "border-transparent"
                    }`}
                    aria-label="Show image"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={src} alt="" className="size-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Overview */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge>{pkg.category}</Badge>
              <span className="flex items-center gap-1 text-sm text-muted-foreground">
                <Users className="size-4" /> Minimum {pkg.minGuests} guests
              </span>
            </div>
            <h1 className="font-serif text-3xl font-bold sm:text-4xl">{pkg.name}</h1>
            <p className="text-2xl font-bold text-primary">
              {formatPrice(pkg.pricePerPerson)}
              <span className="text-sm font-normal text-muted-foreground"> / person</span>
            </p>
            <p className="whitespace-pre-line text-muted-foreground">{pkg.description}</p>
          </div>

          {/* Menu */}
          <section className="space-y-4">
            <h2 className="font-serif text-2xl font-bold">Menu</h2>
            {grouped.map(({ cat, items }) => (
              <div key={cat}>
                <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-muted-foreground">{cat}</h3>
                <div className="grid gap-3 sm:grid-cols-2">
                  {items.map((m) => (
                    <div key={m.name} className="flex gap-3 rounded-lg border bg-card p-3">
                      {m.image && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={m.image} alt={m.name} loading="lazy" className="size-16 shrink-0 rounded-md object-cover" />
                      )}
                      <div className="min-w-0">
                        <p className="font-medium">{m.name}</p>
                        {m.description && <p className="line-clamp-2 text-xs text-muted-foreground">{m.description}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </section>

          {pkg.additionalInfo && (
            <section className="space-y-2">
              <h2 className="font-serif text-2xl font-bold">Good to know</h2>
              <p className="whitespace-pre-line text-muted-foreground">{pkg.additionalInfo}</p>
            </section>
          )}

          {/* Caterer */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Store className="size-5 text-primary" />
                About the caterer
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              {caterer.businessImage && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={caterer.businessImage} alt="" className="size-20 rounded-lg object-cover" />
              )}
              <p className="font-medium">{caterer.businessName || pkg.businessName || pkg.managerName}</p>
              {caterer.businessDescription && (
                <p className="text-muted-foreground">{caterer.businessDescription}</p>
              )}
              {caterer.phone && (
                <p className="flex items-center gap-2 text-muted-foreground">
                  <Phone className="size-4" /> {caterer.phone}
                </p>
              )}
              {caterer.address && (
                <p className="flex items-center gap-2 text-muted-foreground">
                  <MapPin className="size-4" /> {caterer.address}
                </p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Booking */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <BookingForm pkg={pkg} />
        </aside>
      </div>
    </div>
  );
}