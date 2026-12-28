import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { buttonVariants } from "@/components/ui/button";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <>
      <Navbar />
      <main className="flex flex-1 flex-col items-center justify-center px-4 py-20 text-center">
        <p className="font-serif text-7xl font-bold text-primary">404</p>
        <h1 className="mt-4 font-serif text-2xl font-bold">Page not found</h1>
        <p className="mt-2 max-w-sm text-muted-foreground">
          The page you are looking for does not exist or has been moved.
        </p>
        <div className="mt-6 flex gap-3">
          <Link href="/" className={buttonVariants()}>
            Back to home
          </Link>
          <Link href="/packages" className={buttonVariants({ variant: "outline" })}>
            Browse packages
          </Link>
        </div>
      </main>
      <Footer />
    </>
  );
}