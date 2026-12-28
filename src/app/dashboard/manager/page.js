import AnalyticsView from "@/components/dashboard/AnalyticsView";

export default function ManagerOverview() {
  return (
    <AnalyticsView
      role="manager"
      title="Manager overview"
      subtitle="Revenue, bookings and your best performing packages."
      bookingsHref="/dashboard/manager/payments"
    />
  );
}