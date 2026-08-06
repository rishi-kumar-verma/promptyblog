"use client";

import Link from "next/link";
import useSWR from "swr";
import { Shield, AlertTriangle, Ban, FileText } from "lucide-react";

export default function AdminModerationPage() {
  const { data: usersData } = useSWR<{ users: Array<{ status: string; role: string }> }>("/api/users");
  const { data: postsData } = useSWR<{ posts: Array<{ status: string }> }>(
    "/api/posts?status=&limit=1000"
  );

  const banned = usersData?.users?.filter((u) => u.status === "banned").length || 0;
  const inactive = usersData?.users?.filter((u) => u.status === "inactive").length || 0;
  const rejected = postsData?.posts?.filter((p) => p.status === "rejected").length || 0;
  const pending = postsData?.posts?.filter((p) => p.status === "pending").length || 0;

  const cards = [
    {
      icon: FileText,
      label: "Pending Posts",
      value: pending,
      color: "from-amber-500 to-orange-500",
      href: "/admin/posts?status=pending",
    },
    {
      icon: AlertTriangle,
      label: "Rejected Posts",
      value: rejected,
      color: "from-red-500 to-rose-500",
      href: "/admin/posts?status=rejected",
    },
    {
      icon: Ban,
      label: "Banned Users",
      value: banned,
      color: "from-slate-500 to-slate-700",
      href: "/admin/users?status=banned",
    },
    {
      icon: Shield,
      label: "Inactive Users",
      value: inactive,
      color: "from-yellow-500 to-amber-600",
      href: "/admin/users?status=inactive",
    },
  ];

  return (
    <div className="p-4 md:p-8">
      <div className="mb-6">
        <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-2">
          <Shield className="w-7 h-7" /> Moderation
        </h1>
        <p className="text-muted-foreground mt-1">Overview of moderation queues</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c) => (
          <Link
            key={c.label}
            href={c.href}
            className="bg-card border border-border rounded-2xl p-5 hover:shadow-md transition-all"
          >
            <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${c.color} flex items-center justify-center mb-3`}>
              <c.icon className="w-5 h-5 text-white" />
            </div>
            <div className="text-2xl md:text-3xl font-bold">{c.value}</div>
            <div className="text-xs md:text-sm text-muted-foreground mt-1">{c.label}</div>
          </Link>
        ))}
      </div>
    </div>
  );
}
