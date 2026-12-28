import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export const metadata = { title: "About Us" };

const roles = [
  {
    title: "For customers",
    text: "Compare packages with clear per person prices, see every menu item, book your date and pay after the event.",
  },
  {
    title: "For caterers",
    text: "Publish packages and menus, accept requests and keep each event on track from one dashboard.",
  },
  {
    title: "For the platform",
    text: "Admins manage caterers, categories, packages and transactions to keep listings reliable.",
  },
];

export default function AboutPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
      <h1 className="max-w-3xl font-serif text-4xl font-bold sm:text-5xl">
        One table for hosts and <span className="text-primary">caterers</span>
      </h1>
      <p className="mt-5 max-w-2xl leading-7 text-muted-foreground">
        CaterPro brings catering packages, booking requests and payments into one place, so planning a
        wedding, office lunch or birthday does not need a string of phone calls.
      </p>

      <div className="mt-14 divide-y border-y">
        {roles.map((role) => (
          <section key={role.title} className="grid gap-2 py-8 md:grid-cols-3 md:gap-8">
            <h2 className="font-serif text-2xl font-bold">{role.title}</h2>
            <p className="leading-7 text-muted-foreground md:col-span-2">{role.text}</p>
          </section>
        ))}
      </div>

      <Link href="/packages" className={buttonVariants({ size: "lg", className: "mt-10" })}>
        Explore catering services
      </Link>
    </div>
  );
}