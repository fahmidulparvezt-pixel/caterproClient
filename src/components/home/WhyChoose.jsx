import Link from "next/link";
import { BadgeCheck, CalendarCheck, CreditCard, Layers, Tag } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";

const benefits = [
  { icon: BadgeCheck, title: "Verified catering partners", text: "Manager accounts are approved by an admin." },
  { icon: Layers, title: "Flexible packages", text: "Choose from different categories, menus and price ranges." },
  { icon: Tag, title: "Transparent pricing", text: "A fixed price per person, with the total worked out for you." },
  { icon: CalendarCheck, title: "Easy booking management", text: "Send requests and follow each stage in your dashboard." },
  { icon: CreditCard, title: "Secure online payments", text: "Pay through SSLCommerz after your event is completed." },
];

export default function WhyChoose() {
  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
      <h2 className="font-serif text-3xl font-bold sm:text-4xl">Why choose CaterPro?</h2>

      <ul className="mt-10 grid gap-x-12 sm:grid-cols-2">
        {benefits.map(({ icon: Icon, title, text }) => (
          <li key={title} className="flex gap-4 border-t py-6">
            <Icon className="size-6 shrink-0 text-primary" />
            <div>
              <h3 className="font-serif text-lg font-semibold">{title}</h3>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">{text}</p>
            </div>
          </li>
        ))}
      </ul>

      <div className="mt-12 flex flex-col items-start justify-between gap-6 rounded-xl bg-primary p-8 text-primary-foreground md:flex-row md:items-center">
        <div>
          <h2 className="font-serif text-2xl font-bold">Run a catering business?</h2>
          <p className="mt-2 text-sm">Join CaterPro to publish packages and manage event requests.</p>
        </div>
        <Link href="/contact" className={buttonVariants({ variant: "secondary", size: "lg" })}>
          Become a Catering Partner
        </Link>
      </div>
    </section>
  );
}