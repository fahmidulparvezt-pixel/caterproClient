import BookingDetails from "@/components/dashboard/BookingDetails";
import ReviewForm from "@/components/dashboard/ReviewForm";

export default async function CustomerBookingPage({ params }) {
  const { id } = await params;
  return (
    <div className="space-y-6">
      <BookingDetails id={id} backHref="/dashboard/customer/bookings" />
      <ReviewForm bookingId={id} />
    </div>
  );
}