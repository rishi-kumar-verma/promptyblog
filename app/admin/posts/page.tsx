"use client";

import Link from "next/link";
import { useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import useSWR from "swr";
import { motion } from "framer-motion";
import { formatDate, cn } from "@/lib/utils";
import { Clock, CheckCircle2, XCircle, FileText, Eye } from "lucide-react";

interface Post {
  _id: string;
  title: string;
  slug: string;
  status: string;
  author: { name: string; username: string };
  category?: { name: string };
  createdAt: string;
  views: number;
}

const statuses = [
  { value: "", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
  { value: "draft", label: "Drafts" },
];

function AdminPostsContent() {
  const searchParams = useSearchParams();
  const [filter, setFilter] = useState(searchParams.get("status") || "");

  const { data } = useSWR<{ posts: Post[] }>(
    `/api/posts?status=${filter}&limit=100`
  );

  return (
    <div className="p-4 md:p-8">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="mb-6">
          <h1 className="text-2xl md:text-3xl font-bold">Posts Management</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Review and manage all posts on the platform
          </p>
        </div>

        <div className="flex items-center gap-1 mb-6 overflow-x-auto no-scrollbar">
          {statuses.map((s) => (
            <button
              key={s.value}
              onClick={() => setFilter(s.value)}
              className={cn(
                "px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors",
                filter === s.value
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary hover:bg-secondary/70"
              )}
            >
              {s.label}
            </button>
          ))}
        </div>

        {data?.posts?.length ? (
          <div className="bg-card border border-border rounded-2xl overflow-hidden">
            <div className="divide-y divide-border">
              {data.posts.map((post) => (
                <Link
                  key={post._id}
                  href={`/admin/posts/${post._id}/review`}
                  className="flex flex-col md:flex-row md:items-center justify-between gap-2 p-4 hover:bg-secondary/30 transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium truncate">{post.title}</h3>
                    <div className="flex flex-wrap items-center gap-3 mt-1 text-xs text-muted-foreground">
                      <span>by {post.author.name}</span>
                      {post.category && <span>· {post.category.name}</span>}
                      <span>· {formatDate(post.createdAt)}</span>
                      <span className="flex items-center gap-1">
                        <Eye className="w-3 h-3" /> {post.views}
                      </span>
                    </div>
                  </div>
                  <StatusBadge status={post.status} />
                </Link>
              ))}
            </div>
          </div>
        ) : (
          <div className="text-center py-20 bg-card border border-border rounded-2xl">
            <FileText className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
            <p className="text-muted-foreground">No posts found</p>
          </div>
        )}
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
      label: "Approved",
      icon: CheckCircle2,
      className: "bg-green-500/10 text-green-600",
    },
    rejected: {
      label: "Rejected",
      icon: XCircle,
      className: "bg-red-500/10 text-red-600",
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

export default function AdminPostsPage() {
  return (
    <Suspense fallback={<div className="container mx-auto p-8">Loading...</div>}>
      <AdminPostsContent />
    </Suspense>
  );
}
