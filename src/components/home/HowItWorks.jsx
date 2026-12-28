"use client";

import { motion } from "framer-motion";
import { CalendarCheck, ChefHat, CreditCard, Search } from "lucide-react";

const steps = [
  {
    icon: Search,
    title: "Choose a package",
    text: "Browse catering packages, compare menus and prices, and pick the one that fits your event.",
  },
  {
    icon: CalendarCheck,
    title: "Send a booking request",
    text: "Tell us the date, place and number of guests. The total is calculated for you.",
  },
  {
    icon: ChefHat,
    title: "Caterer prepares",
    text: "The caterer accepts your request and moves your event through preparation to completion.",
  },
  {
    icon: CreditCard,
    title: "Pay online",
    text: "Once the event is completed, pay securely online and keep your transaction record.",
  },
];

export default function HowItWorks() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mb-10 text-center">
        <h2 className="font-serif text-3xl font-bold">How it works</h2>
        <p className="mt-1 text-muted-foreground">From choosing a package to paying, in four simple steps.</p>
      </div>

      <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map(({ icon: Icon, title, text }, i) => (
          <motion.li
            key={title}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: i * 0.1 }}
            className="relative rounded-xl border bg-card p-6 text-center"
          >
            <span className="absolute -top-3 left-1/2 flex size-7 -translate-x-1/2 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
              {i + 1}
            </span>
            <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Icon className="size-7" />
            </span>
            <h3 className="mt-4 font-serif text-lg font-semibold">{title}</h3>
            <p className="mt-2 text-sm text-muted-foreground">{text}</p>
          </motion.li>
        ))}
      </ol>
    </section>
  );
}