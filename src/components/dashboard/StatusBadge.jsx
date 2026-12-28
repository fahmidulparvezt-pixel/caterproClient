import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const BOOKING = {
  pending: "border-amber-300 bg-amber-50 text-amber-700",
  confirmed: "border-blue-300 bg-blue-50 text-blue-700",
  preparation: "border-indigo-300 bg-indigo-50 text-indigo-700",
  in_progress: "border-violet-300 bg-violet-50 text-violet-700",
  completed: "border-green-300 bg-green-50 text-green-700",
  rejected: "border-red-300 bg-red-50 text-red-700",
  cancelled: "border-gray-300 bg-gray-50 text-gray-600",
};

const PAYMENT = {
  unpaid: "border-gray-300 bg-gray-50 text-gray-600",
  pending: "border-amber-300 bg-amber-50 text-amber-700",
  paid: "border-green-300 bg-green-50 text-green-700",
  failed: "border-red-300 bg-red-50 text-red-700",
  refunded: "border-blue-300 bg-blue-50 text-blue-700",
};

export const prettyStatus = (s) => String(s || "").replace(/[_-]/g, " ").replace(/^\w/, (c) => c.toUpperCase());

export default function StatusBadge({ status, type = "booking" }) {
  const map = type === "payment" ? PAYMENT : BOOKING;
  return (
    <Badge variant="outline" className={cn("capitalize", map[status])}>
      {type === "payment" ? `Payment: ${prettyStatus(status)}` : prettyStatus(status)}
    </Badge>
  );
}