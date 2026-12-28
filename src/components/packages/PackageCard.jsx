import Link from "next/link";
import { ArrowRight, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";

export const formatPrice = (n) => `৳${Number(n || 0).toLocaleString("en-BD")}`;

export default function PackageCard({ pkg }) {
  return (
    <Card className="group flex h-full flex-col overflow-hidden pt-0 transition-shadow hover:shadow-lg">
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={pkg.image}
          alt={pkg.name}
          loading="lazy"
          className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <Badge className="absolute left-3 top-3">{pkg.category}</Badge>
      </div>

      <CardContent className="flex-1 space-y-2">
        <h3 className="line-clamp-1 font-serif text-lg font-semibold">{pkg.name}</h3>
        <p className="line-clamp-2 text-sm text-muted-foreground">{pkg.shortDescription}</p>
        {pkg.businessName && <p className="text-xs text-muted-foreground">by {pkg.businessName}</p>}
      </CardContent>

      <CardFooter className="flex items-center justify-between gap-2">
        <div>
          <p className="text-lg font-bold text-primary">
            {formatPrice(pkg.pricePerPerson)}
            <span className="text-xs font-normal text-muted-foreground"> / person</span>
          </p>
          <p className="flex items-center gap-1 text-xs text-muted-foreground">
            <Users className="size-3" /> Min {pkg.minGuests} guests
          </p>
        </div>
        <Link href={`/packages/${pkg._id}`} className={buttonVariants({ size: "sm" })}>
          Details
          <ArrowRight className="size-4" />
        </Link>
      </CardFooter>
    </Card>
  );
}