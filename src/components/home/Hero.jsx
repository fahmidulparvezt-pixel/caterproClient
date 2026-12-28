"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, CalendarCheck, CreditCard, UtensilsCrossed } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { useSession } from "@/lib/auth-client";

const stats = [
  { icon: UtensilsCrossed, label: "Curated packages" },
  { icon: CalendarCheck, label: "Easy event booking" },
  { icon: CreditCard, label: "Secure online payment" },
];

export default function Hero() {
  const { data: session, isPending } = useSession();
  const loggedIn = Boolean(session?.user);

  return (
    <section className="bg-accent/40">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-24">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          <h1 className="font-serif text-4xl font-bold leading-tight sm:text-5xl lg:text-6xl">
            Great food for every <span className="text-primary">special occasion</span>
          </h1>
          <p className="mt-5 max-w-xl text-base text-muted-foreground sm:text-lg">
            Compare catering packages, book your event date and pay online. Weddings, birthdays and corporate
            events, handled by trusted caterers.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/packages" className={buttonVariants({ size: "lg" })}>
              Explore Catering Services
              <ArrowRight className="size-4" />
            </Link>
            {!isPending && (
              <Link
                href={loggedIn ? "/dashboard" : "/contact"}
                className={buttonVariants({ size: "lg", variant: "outline" })}
              >
                {loggedIn ? "Go to dashboard" : "Become a Catering Partner"}
              </Link>
            )}
          </div>

          <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-sm font-medium">
            {stats.map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-2">
                <Icon className="size-4 text-primary" />
                {label}
              </li>
            ))}
          </ul>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="relative aspect-[4/3] overflow-hidden rounded-t-full rounded-b-2xl bg-muted shadow-lg"
        >
          <Image
            src="/hero.jpg"
            alt="Catering food served for an event"
            fill
            priority
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover"
          />
        </motion.div>
      </div>
    </section>
  );
}