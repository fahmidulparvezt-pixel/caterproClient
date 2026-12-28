import Link from "next/link";
import { ChefHat } from "lucide-react";
import { cn } from "@/lib/utils";

// Logo colors: shaded black background, off-white text, coffee colored icon
const BG = "bg-[#1c1917]";
const TEXT = "text-[#f5f1e8]";
const ICON = "text-[#b98b63]";

export default function Logo({ href = "/", className }) {
  return (
    <Link
      href={href}
      aria-label="CaterPro home"
      className={cn(
        "inline-flex items-center gap-2 rounded-lg px-3 py-1.5 font-serif text-xl font-bold",
        BG,
        TEXT,
        className
      )}
    >
      <ChefHat className={cn("size-6", ICON)} />
      CaterPro
    </Link>
  );
}