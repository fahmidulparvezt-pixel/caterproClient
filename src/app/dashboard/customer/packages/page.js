import { Suspense } from "react";
import PackagesExplorer from "@/components/packages/PackagesExplorer";

export const metadata = { title: "Explore packages" };

export default function CustomerPackagesPage() {
  return (
    <Suspense fallback={<p className="text-muted-foreground">Loading...</p>}>
      <PackagesExplorer />
    </Suspense>
  );
}