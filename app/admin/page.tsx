"use client";

import Link from "next/link";
import useSWR from "swr";
import { motion } from "framer-motion";
import {
  Users,
  FileText,
  Clock,
  CheckCircle2,
  Tag as TagIcon,
  FolderTree,
} from "lucide-react";

interface Stats {
  posts: Array<{ _id: string; title: string; status: string; createdAt: string }>;
}

interface UsersData {
  users: Array<{ _id: string; role: string; status: string }>;
}

export default function AdminDashboard() {
  const { data: pendingPosts } = useSWR<Stats>(
    "/api/posts?status=pending&limit=100"
  );
  const { data: allPosts } = useSWR<Stats>("/api/posts?status=&limit=1000");
  const { data: usersData } = useSWR<UsersData>("/api/users");

  const totalPosts = allPosts?.posts?.length || 0;
  const pendingCount = pendingPosts?.posts?.length || 0;
  const totalUsers = usersData?.users?.length || 0;
  const creatorsCount =
    usersData?.users?.filter((u) => u.role === "creator").length || 0;

  const stats = [
    {
      icon: FileText,
      label: "Total Posts",
      value: totalPosts,
      color: "from-blue-500 to-cyan-500",
      href: "/admin/posts",
    },
    {
      icon: Clock,
      label: "Pending Review",
      value: pendingCount,
      color: "from-amber-500 to-orange-500",
      href: "/admin/posts?status=pending",
      highlight: pendingCount > 0,
    },
    {
      icon: Users,
      label: "Total Users",
      value: totalUsers,
      color: "from-purple-500 to-pink-500",
      href: "/admin/users",
    },
    {
      icon: CheckCircle2,
      label: "Active Creators",
      value: creatorsCount,
      color: "from-green-500 to-emerald-500",
      href: "/admin/users?role=creator",
    },
  ];

  return (
    <div className="p-4 md:p-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="mb-8">
          <h1 className="text-2xl md:text-3xl font-bold">Admin Dashboard</h1>
          <p className="text-muted-foreground mt-1">
            Manage your platform and review submissions
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <Link
                href={stat.href}
                className="block bg-card border border-border rounded-2xl p-5 hover:shadow-lg transition-all relative"
              >
                {stat.highlight && (
                  <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full animate-pulse" />
                )}
                <div
                  className={`w-10 h-10 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center mb-3`}
                >
                  <stat.icon className="w-5 h-5 text-white" />
                </div>
                <div className="text-2xl md:text-3xl font-bold">
                  {stat.value}
                </div>
                <div className="text-xs md:text-sm text-muted-foreground mt-1">
                  {stat.label}
                </div>
              </Link>
            </motion.div>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Link
            href="/admin/posts?status=pending"
            className="p-5 rounded-2xl bg-card border border-border hover:shadow-md transition-shadow"
          >
            <Clock className="w-8 h-8 text-amber-500 mb-3" />
            <h3 className="font-semibold mb-1">Review Posts</h3>
            <p className="text-sm text-muted-foreground">
              {pendingCount} posts awaiting review
            </p>
          </Link>

          <Link
            href="/admin/categories"
            className="p-5 rounded-2xl bg-card border border-border hover:shadow-md transition-shadow"
          >
            <FolderTree className="w-8 h-8 text-blue-500 mb-3" />
            <h3 className="font-semibold mb-1">Categories</h3>
            <p className="text-sm text-muted-foreground">
              Manage blog categories
            </p>
          </Link>

          <Link
            href="/admin/users"
            className="p-5 rounded-2xl bg-card border border-border hover:shadow-md transition-shadow"
          >
            <Users className="w-8 h-8 text-purple-500 mb-3" />
            <h3 className="font-semibold mb-1">Users</h3>
            <p className="text-sm text-muted-foreground">
              {totalUsers} registered users
            </p>
          </Link>
        </div>

        {/* Recent Pending Posts */}
        <div className="bg-card border border-border rounded-2xl overflow-hidden">
          <div className="p-5 border-b border-border flex items-center justify-between">
            <h2 className="font-semibold">Pending Posts</h2>
            <Link
              href="/admin/posts?status=pending"
              className="text-sm text-primary hover:underline"
            >
              View all
            </Link>
          </div>

          {pendingPosts?.posts?.length ? (
            <div className="divide-y divide-border">
              {pendingPosts.posts.slice(0, 5).map((post) => (
                <Link
                  key={post._id}
                  href={`/admin/posts/${post._id}/review`}
                  className="flex items-center justify-between p-4 hover:bg-secondary/50"
                >
                  <div>
                    <h3 className="font-medium">{post.title}</h3>
                    <p className="text-xs text-muted-foreground mt-1">
                      Submitted{" "}
                      {new Date(post.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <span className="text-xs px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-600">
                    Review
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <div className="p-12 text-center">
              <CheckCircle2 className="w-12 h-12 mx-auto text-green-500 mb-3" />
              <h3 className="font-semibold mb-1">All caught up!</h3>
              <p className="text-sm text-muted-foreground">
                No posts pending review
              </p>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
