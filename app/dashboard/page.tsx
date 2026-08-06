"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import useSWR from "swr";
import { useSession } from "next-auth/react";
import {
  PenSquare,
  FileText,
  Eye,
  Heart,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
} from "lucide-react";
import { motion } from "framer-motion";

interface DashboardData {
  posts: Array<{
    _id: string;
    title: string;
    status: string;
    views: number;
    likes: string[];
    createdAt: string;
  }>;
}

export default function DashboardPage() {
  const { data: session } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (session?.user?.role === "admin") router.replace("/admin");
  }, [session, router]);

  const { data: myPosts } = useSWR<DashboardData>(
    session?.user?.id ? `/api/posts?author=${session.user.id}&status=` : null
  );

  const totalViews =
    myPosts?.posts?.reduce((sum, p) => sum + p.views, 0) || 0;
  const totalLikes =
    myPosts?.posts?.reduce((sum, p) => sum + p.likes.length, 0) || 0;
  const publishedCount =
    myPosts?.posts?.filter((p) => p.status === "approved").length || 0;
  const pendingCount =
    myPosts?.posts?.filter((p) => p.status === "pending").length || 0;

  const stats = [
    {
      icon: FileText,
      label: "Total Posts",
      value: myPosts?.posts?.length || 0,
      color: "from-blue-500 to-cyan-500",
    },
    {
      icon: Eye,
      label: "Total Views",
      value: totalViews,
      color: "from-purple-500 to-pink-500",
    },
    {
      icon: Heart,
      label: "Total Likes",
      value: totalLikes,
      color: "from-rose-500 to-orange-500",
    },
    {
      icon: CheckCircle2,
      label: "Published",
      value: publishedCount,
      color: "from-green-500 to-emerald-500",
    },
  ];

  return (
    <div className="container mx-auto px-4 md:px-6 py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold">
              Welcome back, {session?.user?.name?.split(" ")[0]} 👋
            </h1>
            <p className="text-muted-foreground mt-1">
              Here&apos;s an overview of your activity
            </p>
          </div>
          <Link
            href="/dashboard/posts/new"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground font-medium hover:opacity-90 transition-opacity"
          >
            <PenSquare className="w-4 h-4" />
            New Story
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="bg-card border border-border rounded-2xl p-5"
            >
              <div
                className={`w-10 h-10 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center mb-3`}
              >
                <stat.icon className="w-5 h-5 text-white" />
              </div>
              <div className="text-2xl md:text-3xl font-bold">{stat.value}</div>
              <div className="text-xs md:text-sm text-muted-foreground mt-1">
                {stat.label}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Pending Notice */}
        {pendingCount > 0 && (
          <div className="mb-6 p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-start gap-3">
            <Clock className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-medium text-sm">
                {pendingCount} post{pendingCount > 1 ? "s" : ""} awaiting review
              </p>
              <p className="text-xs text-muted-foreground">
                Our team will review your submission soon
              </p>
            </div>
          </div>
        )}

        {/* Recent Posts */}
        <div className="bg-card border border-border rounded-2xl overflow-hidden">
          <div className="p-5 border-b border-border flex items-center justify-between">
            <h2 className="font-semibold">Recent Posts</h2>
            <Link
              href="/dashboard/posts"
              className="text-sm text-primary hover:underline"
            >
              View all
            </Link>
          </div>

          {myPosts?.posts?.length ? (
            <div className="divide-y divide-border">
              {myPosts.posts.slice(0, 5).map((post) => (
                <Link
                  key={post._id}
                  href={`/dashboard/posts/${post._id}/edit`}
                  className="flex items-center justify-between p-4 hover:bg-secondary/50 transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium truncate">{post.title}</h3>
                    <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Eye className="w-3 h-3" /> {post.views}
                      </span>
                      <span className="flex items-center gap-1">
                        <Heart className="w-3 h-3" /> {post.likes.length}
                      </span>
                    </div>
                  </div>
                  <StatusBadge status={post.status} />
                </Link>
              ))}
            </div>
          ) : (
            <div className="p-12 text-center">
              <FileText className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
              <h3 className="font-semibold mb-1">No posts yet</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Start writing your first story
              </p>
              <Link
                href="/dashboard/posts/new"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium"
              >
                <PenSquare className="w-4 h-4" />
                New Story
              </Link>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const config: Record<
    string,
    { label: string; icon: React.ElementType; className: string }
  > = {
    draft: {
      label: "Draft",
      icon: FileText,
      className: "bg-secondary text-secondary-foreground",
    },
    pending: {
      label: "Pending",
      icon: Clock,
      className: "bg-amber-500/10 text-amber-600",
    },
    approved: {
      label: "Published",
      icon: CheckCircle2,
      className: "bg-green-500/10 text-green-600",
    },
    rejected: {
      label: "Rejected",
      icon: XCircle,
      className: "bg-red-500/10 text-red-600",
    },
    archived: {
      label: "Archived",
      icon: AlertCircle,
      className: "bg-secondary text-muted-foreground",
    },
  };

  const c = config[status] || config.draft;
  const Icon = c.icon;

  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${c.className}`}
    >
      <Icon className="w-3 h-3" />
      {c.label}
    </span>
  );
}
