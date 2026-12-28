import AnalyticsView from "@/components/dashboard/AnalyticsView";

export default function ManagerOverview() {
  return (
    <AnalyticsView
      title="Manager overview"
      subtitle="Revenue, bookings and your best performing packages."
      bookingsHref="/dashboard/manager/bookings"
    />
  );
}