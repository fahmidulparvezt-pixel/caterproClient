"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Skeleton } from "@/components/ui/skeleton";
import { useSession } from "@/lib/auth-client";

/**
 * <RoleGuard allow={["admin"]}>...</RoleGuard>
 * - waits for the session to load (no login flash on refresh)
 * - not logged in -> /login?redirect=<current page>
 * - wrong role or deactivated account -> /unauthorized
 */
export default function RoleGuard({ allow, children }) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, isPending } = useSession();

  const user = session?.user;
  const role = user?.role || "customer";
  const allowed = Boolean(user) && user.isActive !== false && allow.includes(role);

  useEffect(() => {
    if (isPending) return;
    if (!user) router.replace(`/login?redirect=${encodeURIComponent(pathname)}`);
    else if (!allowed) router.replace("/unauthorized");
  }, [isPending, user, allowed, pathname, router]);

  if (isPending || !allowed) {
    return (
      <div className="space-y-4 p-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  return children;
}