import BookingDetails from "@/components/dashboard/BookingDetails";

export default async function AdminBookingPage({ params }) {
  const { id } = await params;
  return <BookingDetails id={id} backHref="/dashboard/admin/bookings" />;
}