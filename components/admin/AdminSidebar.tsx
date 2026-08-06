"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import useSWR from "swr";
import {
  LayoutDashboard,
  FileText,
  PenSquare,
  Clock,
  Users,
  FolderTree,
  Tag as TagIcon,
  MessageSquare,
  BarChart3,
  Settings,
  Shield,
  Menu,
  X,
  ChevronLeft,
  Home,
  LogOut,
} from "lucide-react";
import { signOut } from "next-auth/react";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  badgeKey?: "pending";
}

const NAV_SECTIONS: { title: string; items: NavItem[] }[] = [
  {
    title: "Overview",
    items: [
      { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
      { label: "Analytics", href: "/admin/analytics", icon: BarChart3 },
    ],
  },
  {
    title: "Content",
    items: [
      { label: "Write Post", href: "/dashboard/posts/new", icon: PenSquare },
      { label: "All Posts", href: "/admin/posts", icon: FileText },
      {
        label: "Pending Review",
        href: "/admin/posts?status=pending",
        icon: Clock,
        badgeKey: "pending",
      },
      { label: "Comments", href: "/admin/comments", icon: MessageSquare },
      { label: "Categories", href: "/admin/categories", icon: FolderTree },
      { label: "Tags", href: "/admin/tags", icon: TagIcon },
    ],
  },
  {
    title: "Community",
    items: [
      { label: "Users", href: "/admin/users", icon: Users },
      { label: "Moderation", href: "/admin/moderation", icon: Shield },
    ],
  },
  {
    title: "System",
    items: [{ label: "Settings", href: "/admin/settings", icon: Settings }],
  },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  const { data: pendingData } = useSWR<{ posts: unknown[] }>(
    "/api/posts?status=pending&limit=100"
  );
  const badges = { pending: pendingData?.posts?.length || 0 };

  const isActive = (href: string) => {
    const [path] = href.split("?");
    if (path === "/admin") return pathname === "/admin";
    return pathname === path || pathname.startsWith(path + "/");
  };

  const NavContent = (
    <nav className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-4 h-16 border-b border-border">
        {!collapsed && (
          <Link href="/admin" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
              <Shield className="w-4 h-4 text-white" />
            </div>
            <div className="leading-tight">
              <div className="text-sm font-bold">Admin Panel</div>
              <div className="text-[10px] text-muted-foreground">Prompty</div>
            </div>
          </Link>
        )}
        {collapsed && (
          <div className="w-8 h-8 mx-auto rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
            <Shield className="w-4 h-4 text-white" />
          </div>
        )}
        <button
          onClick={() => setCollapsed((c) => !c)}
          className="hidden md:flex items-center justify-center w-7 h-7 rounded-md hover:bg-secondary text-muted-foreground"
          title={collapsed ? "Expand" : "Collapse"}
        >
          <ChevronLeft
            className={`w-4 h-4 transition-transform ${collapsed ? "rotate-180" : ""}`}
          />
        </button>
        <button
          onClick={() => setMobileOpen(false)}
          className="md:hidden w-8 h-8 flex items-center justify-center rounded-md hover:bg-secondary"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Sections */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        {NAV_SECTIONS.map((section) => (
          <div key={section.title}>
            {!collapsed && (
              <div className="px-3 mb-2 text-[10px] uppercase tracking-wider font-semibold text-muted-foreground">
                {section.title}
              </div>
            )}
            <div className="space-y-1">
              {section.items.map((item) => {
                const active = isActive(item.href);
                const badge = item.badgeKey ? badges[item.badgeKey] : 0;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    title={collapsed ? item.label : undefined}
                    className={`group flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors relative ${active
                      ? "bg-primary/10 text-primary font-medium"
                      : "text-foreground/70 hover:bg-secondary hover:text-foreground"
                      } ${collapsed ? "justify-center" : ""}`}
                  >
                    <item.icon className="w-4 h-4 flex-shrink-0" />
                    {!collapsed && <span className="flex-1">{item.label}</span>}
                    {!collapsed && badge > 0 && (
                      <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-amber-500 text-white min-w-[18px] text-center">
                        {badge}
                      </span>
                    )}
                    {collapsed && badge > 0 && (
                      <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-amber-500" />
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Footer */}
      <div className="border-t border-border p-3 space-y-1">
        <Link
          href="/"
          className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-foreground/70 hover:bg-secondary hover:text-foreground ${collapsed ? "justify-center" : ""
            }`}
          title={collapsed ? "Back to site" : undefined}
        >
          <Home className="w-4 h-4" />
          {!collapsed && <span>Back to Site</span>}
        </Link>
        <button
          onClick={() => signOut({ callbackUrl: "/" })}
          className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-red-500 hover:bg-red-500/10 ${collapsed ? "justify-center" : ""
            }`}
          title={collapsed ? "Sign out" : undefined}
        >
          <LogOut className="w-4 h-4" />
          {!collapsed && <span>Sign out</span>}
        </button>
      </div>
    </nav>
  );

  return (
    <>
      {/* Mobile toggle button */}
      <button
        onClick={() => setMobileOpen(true)}
        className="md:hidden fixed top-20 left-3 z-30 w-10 h-10 flex items-center justify-center rounded-lg bg-card border border-border shadow-sm"
        aria-label="Open admin menu"
      >
        <Menu className="w-5 h-5" />
      </button>

      {/* Desktop sidebar */}
      <aside
        className={`hidden md:flex fixed top-16 bottom-0 left-0 z-20 bg-card border-r border-border transition-all duration-200 ${collapsed ? "w-16" : "w-64"
          }`}
      >
        {NavContent}
      </aside>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="md:hidden fixed inset-0 bg-black/50 z-40"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 220 }}
              className="md:hidden fixed top-0 bottom-0 left-0 z-50 w-72 bg-card border-r border-border"
            >
              {NavContent}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Spacer for desktop */}
      <div
        className={`hidden md:block flex-shrink-0 transition-all duration-200 ${collapsed ? "w-16" : "w-64"
          }`}
      />
    </>
  );
}
