"use client";

import { useEffect, useState } from "react";
import { Star } from "lucide-react";
import { api } from "@/lib/api";

export default function Testimonials() {
  const [reviews, setReviews] = useState([]);

  useEffect(() => {
    api("/api/reviews/latest")
      .then((res) => setReviews(res.data))
      .catch(() => setReviews([]));
  }, []);

  if (reviews.length === 0) return null;

  return (
    <section aria-labelledby="testimonials-title" className="bg-primary/5">
      <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
        <h2 id="testimonials-title" className="font-serif text-3xl font-bold sm:text-4xl">
          What hosts say
        </h2>

        <div className="mt-10 grid gap-10 md:grid-cols-3">
          {reviews.map((item, index) => (
            <figure key={index} className="border-t-2 border-primary pt-6">
              <div className="flex gap-1" role="img" aria-label={`${item.rating} out of 5 stars`}>
                {Array.from({ length: item.rating }).map((_, i) => (
                  <Star key={i} className="size-4 fill-primary text-primary" />
                ))}
              </div>
              <blockquote className="mt-3 break-words font-serif text-xl leading-8">
                <p>“{item.comment}”</p>
              </blockquote>
              <figcaption className="mt-4 text-sm">
                <span className="block font-semibold">{item.customerName}</span>
                <span className="text-muted-foreground">
                  {item.eventType}
                  {item.packageName ? ` · ${item.packageName}` : ""}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}