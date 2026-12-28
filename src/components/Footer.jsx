import Link from "next/link";
import { ChefHat } from "lucide-react";

export default function Footer() {
  return (
    <footer className="mt-auto border-t bg-secondary/50">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-3 lg:px-8">
        <div>
          <Link href="/" className="flex items-center gap-2 font-serif text-xl font-bold">
            <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <ChefHat className="size-5" />
            </span>
            CaterPro
          </Link>
          <p className="mt-3 max-w-xs text-sm text-muted-foreground">
            Browse catering packages, book your event and pay online, all in one place.
          </p>
        </div>

        <div>
          <h3 className="text-sm font-semibold">Explore</h3>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li>
              <Link href="/" className="hover:text-foreground">Home</Link>
            </li>
            <li>
              <Link href="/packages" className="hover:text-foreground">Packages</Link>
            </li>
            <li>
              <Link href="/login" className="hover:text-foreground">Login</Link>
            </li>
            <li>
              <Link href="/register" className="hover:text-foreground">Register</Link>
            </li>
            <li>
              <Link href="/privacy" className="hover:text-foreground">Privacy Policy</Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold">Contact</h3>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li>support@caterpro.example</li>
            <li>+880 1700-000000</li>
            <li>Dhaka, Bangladesh</li>
          </ul>
        </div>
      </div>
      <div className="border-t py-4 text-center text-xs text-muted-foreground">
        &copy; {new Date().getFullYear()} CaterPro. All rights reserved.
      </div>
    </footer>
  );
}