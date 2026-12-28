import BookingDetails from "@/components/dashboard/BookingDetails";

export default async function ManagerBookingPage({ params }) {
  const { id } = await params;
  return <BookingDetails id={id} backHref="/dashboard/manager/bookings" />;
}