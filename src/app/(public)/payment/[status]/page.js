import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, XCircle } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";

export const metadata = { title: "Payment" };

const CONTENT = {
  success: {
    icon: CheckCircle2,
    color: "text-green-600 bg-green-100",
    title: "Payment successful",
    text: "Thank you! Your payment was verified and your booking is now marked as paid.",
  },
  fail: {
    icon: XCircle,
    color: "text-red-600 bg-red-100",
    title: "Payment failed",
    text: "We could not verify your payment. You were not charged for this booking, you can try again.",
  },
  cancel: {
    icon: XCircle,
    color: "text-amber-600 bg-amber-100",
    title: "Payment cancelled",
    text: "You cancelled the payment. Your booking is still waiting, you can pay whenever you are ready.",
  },
};

export default async function PaymentResultPage({ params, searchParams }) {
  const { status } = await params;
  const { tran_id: tranId } = await searchParams;
  const info = CONTENT[status];
  if (!info) notFound();
  const Icon = info.icon;

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center px-4 text-center">
      <span className={`flex size-16 items-center justify-center rounded-full ${info.color}`}>
        <Icon className="size-8" />
      </span>
      <h1 className="mt-6 font-serif text-3xl font-bold">{info.title}</h1>
      <p className="mt-2 text-muted-foreground">{info.text}</p>
      {tranId && (
        <p className="mt-4 rounded-md bg-muted px-3 py-1 text-xs text-muted-foreground">
          Transaction ID: {tranId}
        </p>
      )}
      <div className="mt-6 flex gap-3">
        <Link href="/dashboard/customer/bookings" className={buttonVariants()}>
          My bookings
        </Link>
        <Link href="/" className={buttonVariants({ variant: "outline" })}>
          Go home
        </Link>
      </div>
    </div>
  );
}