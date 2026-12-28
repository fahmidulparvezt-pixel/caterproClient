import AnalyticsView from "@/components/dashboard/AnalyticsView";

export default function AdminOverview() {
  return (
    <AnalyticsView
      role="admin"
      title="Admin overview"
      subtitle="Platform-wide revenue, bookings and popular packages."
      bookingsHref="/dashboard/admin/transactions"
    />
  );
}