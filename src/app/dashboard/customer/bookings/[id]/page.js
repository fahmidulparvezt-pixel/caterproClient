import BookingDetails from "@/components/dashboard/BookingDetails";

export default async function CustomerBookingPage({ params }) {
  const { id } = await params;
  return <BookingDetails id={id} backHref="/dashboard/customer/bookings" />;
}