"use client";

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
    <section className="relative overflow-hidden bg-gradient-to-b from-accent/60 to-background">
      <div className="mx-auto max-w-7xl px-4 py-20 text-center sm:px-6 sm:py-28 lg:px-8">
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mx-auto mb-4 w-fit rounded-full border bg-background px-4 py-1 text-xs font-medium text-primary"
        >
          Catering made simple
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="mx-auto max-w-3xl font-serif text-4xl font-bold leading-tight sm:text-5xl lg:text-6xl"
        >
          Great food for every <span className="text-primary">special occasion</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mx-auto mt-5 max-w-2xl text-base text-muted-foreground sm:text-lg"
        >
          Compare catering packages, book your event date and pay online. Weddings, birthdays and corporate
          events, handled by trusted caterers.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row"
        >
          <Link href="/packages" className={buttonVariants({ size: "lg" })}>
            Browse packages
            <ArrowRight className="size-4" />
          </Link>
          {!isPending && (
            <Link
              href={loggedIn ? "/dashboard" : "/register"}
              className={buttonVariants({ size: "lg", variant: "outline" })}
            >
              {loggedIn ? "Go to dashboard" : "Create an account"}
            </Link>
          )}
        </motion.div>

        <motion.ul
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.5 }}
          className="mx-auto mt-14 grid max-w-3xl gap-4 sm:grid-cols-3"
        >
          {stats.map(({ icon: Icon, label }) => (
            <li key={label} className="flex items-center justify-center gap-2 rounded-xl border bg-card px-4 py-3 text-sm font-medium">
              <Icon className="size-4 text-primary" />
              {label}
            </li>
          ))}
        </motion.ul>
      </div>
    </section>
  );
}