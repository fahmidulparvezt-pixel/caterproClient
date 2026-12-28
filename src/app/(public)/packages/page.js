import { Suspense } from "react";
import PackagesExplorer from "@/components/packages/PackagesExplorer";

export const metadata = { title: "Packages" };

export default function PackagesPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-10">Loading...</div>}>
      <PackagesExplorer />
    </Suspense>
  );
}