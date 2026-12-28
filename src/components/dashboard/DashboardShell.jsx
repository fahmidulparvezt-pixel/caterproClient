"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  CalendarCheck,
  CalendarClock,
  ChefHat,
  ClipboardList,
  CreditCard,
  FolderTree,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Receipt,
  Search,
  Store,
  UserRound,
  Users,
  UserCog,
  Wallet,
  X,
} from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import RoleGuard from "@/components/dashboard/RoleGuard";
import { cn } from "@/lib/utils";
import { signOut, useSession } from "@/lib/auth-client";

const NAV = {
  customer: [
    { href: "/dashboard/customer", label: "Overview", icon: LayoutDashboard, exact: true },
    { href: "/dashboard/customer/packages", label: "Explore packages", icon: Search },
    { href: "/dashboard/customer/bookings", label: "My bookings", icon: CalendarCheck },
    { href: "/dashboard/customer/payments", label: "Payment history", icon: CreditCard },
    { href: "/dashboard/customer/profile", label: "My profile", icon: UserRound },
  ],
  manager: [
    { href: "/dashboard/manager", label: "Overview", icon: LayoutDashboard, exact: true },
    { href: "/dashboard/manager/packages", label: "My packages", icon: Package },
    { href: "/dashboard/manager/bookings", label: "Booking requests", icon: CalendarCheck },
    { href: "/dashboard/manager/events", label: "Events", icon: CalendarClock },
    { href: "/dashboard/manager/payments", label: "Payments", icon: Wallet },
    { href: "/dashboard/manager/profile", label: "Business profile", icon: Store },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Overview", icon: LayoutDashboard, exact: true },
    { href: "/dashboard/admin/managers", label: "Managers", icon: UserCog },
    { href: "/dashboard/admin/customers", label: "Customers", icon: Users },
    { href: "/dashboard/admin/categories", label: "Categories", icon: FolderTree },
    { href: "/dashboard/admin/packages", label: "Packages", icon: Package },
    { href: "/dashboard/admin/bookings", label: "All bookings", icon: ClipboardList },
    { href: "/dashboard/admin/transactions", label: "Transactions", icon: Receipt },
  ],
};

function NavList({ role, onNavigate }) {
  const pathname = usePathname();
  return (
    <nav className="flex flex-col gap-1">
      {NAV[role].map(({ href, label, icon: Icon, exact }) => {
        const active = exact ? pathname === href : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            className={cn(
              "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground",
              active && "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground"
            )}
          >
            <Icon className="size-4" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

function SidebarContent({ role, onNavigate }) {
  const router = useRouter();
  const { data: session } = useSession();
  const user = session?.user;

  async function handleLogout() {
    await signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <div className="flex h-full flex-col gap-6 p-4">
      <Link href="/" className="flex items-center gap-2 font-serif text-xl font-bold">
        <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <ChefHat className="size-5" />
        </span>
        CaterPro
      </Link>

      <div className="flex items-center gap-3 rounded-lg border bg-card p-3">
        <Avatar>
          <AvatarFallback>{(user?.name || "U").charAt(0).toUpperCase()}</AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <p className="truncate text-sm font-medium">{user?.name}</p>
          <Badge variant="secondary" className="mt-1 capitalize">
            {role}
          </Badge>
        </div>
      </div>

      <NavList role={role} onNavigate={onNavigate} />

      <div className="mt-auto flex flex-col gap-1 border-t pt-4">
        <Link
          href="/"
          onClick={onNavigate}
          className="flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium hover:bg-accent"
        >
          <Home className="size-4" />
          Back to site
        </Link>
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-destructive hover:bg-destructive/10"
        >
          <LogOut className="size-4" />
          Logout
        </button>
      </div>
    </div>
  );
}

export default function DashboardShell({ role, children }) {
  const [open, setOpen] = useState(false);

  return (
    <RoleGuard allow={[role]}>
      <div className="flex min-h-screen bg-muted/30">
        {/* Desktop sidebar */}
        <aside className="sticky top-0 hidden h-screen w-64 shrink-0 overflow-y-auto border-r bg-background md:block">
          <SidebarContent role={role} />
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          {/* Mobile top bar */}
          <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b bg-background px-4 md:hidden">
            <Link href="/" className="flex items-center gap-2 font-serif text-lg font-bold">
              <ChefHat className="size-5 text-primary" />
              CaterPro
            </Link>
            <button
              onClick={() => setOpen((v) => !v)}
              className="rounded-md p-2 hover:bg-accent"
              aria-label="Toggle menu"
              aria-expanded={open}
            >
              {open ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </header>

          {open && (
            <div className="fixed inset-x-0 bottom-0 top-14 z-20 overflow-y-auto bg-background md:hidden">
              <SidebarContent role={role} onNavigate={() => setOpen(false)} />
            </div>
          )}

          <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
        </div>
      </div>
    </RoleGuard>
  );
}