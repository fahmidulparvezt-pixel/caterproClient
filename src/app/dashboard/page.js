"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Skeleton } from "@/components/ui/skeleton";
import { useSession } from "@/lib/auth-client";

const ROLES = ["admin", "manager", "customer"];

// /dashboard just sends each person to their own dashboard
export default function DashboardRedirect() {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  useEffect(() => {
    if (isPending) return;
    const user = session?.user;
    if (!user) return router.replace("/login?redirect=/dashboard");
    if (user.isActive === false) return router.replace("/unauthorized");
    const role = ROLES.includes(user.role) ? user.role : "customer";
    router.replace(`/dashboard/${role}`);
  }, [isPending, session, router]);

  return (
    <div className="space-y-4 p-6">
      <Skeleton className="h-8 w-48" />
      <Skeleton className="h-40 w-full" />
    </div>
  );
}