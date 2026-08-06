"use client";

import { motion } from "framer-motion";
import { BarChart3, TrendingUp, Users, FileText, Eye, Heart } from "lucide-react";
import useSWR from "swr";

export default function AdminAnalyticsPage() {
  const { data: postsData } = useSWR<{ posts: Array<{ views?: number; likes?: string[]; status: string }> }>(
    "/api/posts?status=&limit=1000"
  );
  const { data: usersData } = useSWR<{ users: Array<{ role: string }> }>("/api/users");

  const posts = postsData?.posts || [];
  const users = usersData?.users || [];

  const totalViews = posts.reduce((sum, p) => sum + (p.views || 0), 0);
  const totalLikes = posts.reduce((sum, p) => sum + (p.likes?.length || 0), 0);
  const published = posts.filter((p) => p.status === "approved").length;
  const pending = posts.filter((p) => p.status === "pending").length;
  const drafts = posts.filter((p) => p.status === "draft").length;
  const rejected = posts.filter((p) => p.status === "rejected").length;

  const stats = [
    { icon: Eye, label: "Total Views", value: totalViews.toLocaleString(), color: "from-blue-500 to-cyan-500" },
    { icon: Heart, label: "Total Likes", value: totalLikes.toLocaleString(), color: "from-pink-500 to-rose-500" },
    { icon: FileText, label: "Published Posts", value: published, color: "from-green-500 to-emerald-500" },
    { icon: Users, label: "Total Users", value: users.length, color: "from-purple-500 to-indigo-500" },
  ];

  const breakdown = [
    { label: "Published", value: published, color: "bg-green-500" },
    { label: "Pending", value: pending, color: "bg-amber-500" },
    { label: "Drafts", value: drafts, color: "bg-blue-500" },
    { label: "Rejected", value: rejected, color: "bg-red-500" },
  ];
  const total = Math.max(1, published + pending + drafts + rejected);

  return (
    <div className="p-4 md:p-8">
      <div className="mb-6">
        <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-2">
          <BarChart3 className="w-7 h-7" /> Analytics
        </h1>
        <p className="text-muted-foreground mt-1">Platform-wide performance metrics</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="bg-card border border-border rounded-2xl p-5"
          >
            <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${s.color} flex items-center justify-center mb-3`}>
              <s.icon className="w-5 h-5 text-white" />
            </div>
            <div className="text-2xl md:text-3xl font-bold">{s.value}</div>
            <div className="text-xs md:text-sm text-muted-foreground mt-1">{s.label}</div>
          </motion.div>
        ))}
      </div>

      <div className="bg-card border border-border rounded-2xl p-6">
        <h2 className="font-semibold mb-4 flex items-center gap-2">
          <TrendingUp className="w-5 h-5" /> Post Status Breakdown
        </h2>
        <div className="space-y-3">
          {breakdown.map((b) => {
            const pct = Math.round((b.value / total) * 100);
            return (
              <div key={b.label}>
                <div className="flex justify-between text-sm mb-1">
                  <span>{b.label}</span>
                  <span className="text-muted-foreground">{b.value} · {pct}%</span>
                </div>
                <div className="h-2 bg-secondary rounded-full overflow-hidden">
                  <div className={`h-full ${b.color}`} style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
