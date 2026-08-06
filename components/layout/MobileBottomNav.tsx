"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { Home, Search, PenSquare, User } from "lucide-react";
import { cn } from "@/lib/utils";

export function MobileBottomNav() {
  const pathname = usePathname();
  const { data: session } = useSession();

  // Hide on auth pages and editor
  if (
    pathname.startsWith("/login") ||
    pathname.startsWith("/register") ||
    pathname.includes("/posts/new") ||
    pathname.includes("/edit")
  ) {
    return null;
  }

  const isCreator =
    session?.user?.role === "creator" || session?.user?.role === "admin";
  const isLoggedIn = !!session?.user;

  const navItems: Array<{
    href: string;
    icon: typeof Home;
    label: string;
    primary?: boolean;
  }> = [
      { href: "/", icon: Home, label: "Home" },
      { href: "/blog", icon: Search, label: "Explore" },
    ];

  if (isCreator) {
    navItems.push({
      href: "/dashboard/posts/new",
      icon: PenSquare,
      label: "Write",
      primary: true,
    });
  }

  if (isLoggedIn) {
    navItems.push({
      href: `/author/${session.user.username}`,
      icon: User,
      label: "Profile",
    });
  } else {
    navItems.push({ href: "/login", icon: User, label: "Sign In" });
  }

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-background/95 backdrop-blur-md border-t border-border safe-bottom">
      <div className="flex items-center justify-around h-16">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;

          if (item.primary) {
            return (
              <Link
                key={item.label}
                href={item.href}
                className="flex flex-col items-center justify-center -mt-6 w-14 h-14 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 shadow-lg shadow-indigo-500/30 active:scale-95 transition-transform"
              >
                <Icon className="w-6 h-6 text-white" />
              </Link>
            );
          }

          return (
            <Link
              key={item.label}
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center gap-1 flex-1 h-full transition-colors",
                isActive ? "text-primary" : "text-muted-foreground"
              )}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-medium">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
