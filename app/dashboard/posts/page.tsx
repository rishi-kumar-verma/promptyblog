"use client";

import Link from "next/link";
import useSWR from "swr";
import { useSession } from "next-auth/react";
import { useState } from "react";
import { motion } from "framer-motion";
import {
  PenSquare,
  FileText,
  Eye,
  Heart,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Edit2,
  Trash2,
} from "lucide-react";
import { formatDate, cn } from "@/lib/utils";

interface Post {
  _id: string;
  title: string;
  slug: string;
  status: string;
  views: number;
  likes: string[];
  rejectionReason?: string;
  createdAt: string;
  updatedAt: string;
}

const statuses = [
  { value: "", label: "All" },
  { value: "draft", label: "Drafts" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Published" },
  { value: "rejected", label: "Rejected" },
];

export default function MyPostsPage() {
  const { data: session } = useSession();
  const [filterStatus, setFilterStatus] = useState("");

  const { data, mutate } = useSWR<{ posts: Post[] }>(
    session?.user?.id
      ? `/api/posts?author=${session.user.id}&status=${filterStatus}`
      : null
  );

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this post?")) return;
    await fetch(`/api/posts/${id}`, { method: "DELETE" });
    mutate();
  };

  return (
    <div className="container mx-auto px-4 md:px-6 py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold">My Posts</h1>
            <p className="text-muted-foreground mt-1 text-sm">
              Manage all your stories in one place
            </p>
          </div>
          <Link
            href="/dashboard/posts/new"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground font-medium hover:opacity-90"
          >
            <PenSquare className="w-4 h-4" />
            New Story
          </Link>
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center gap-1 mb-6 overflow-x-auto no-scrollbar pb-1">
          {statuses.map((s) => (
            <button
              key={s.value}
              onClick={() => setFilterStatus(s.value)}
              className={cn(
                "px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors",
                filterStatus === s.value
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary hover:bg-secondary/70"
              )}
            >
              {s.label}
            </button>
          ))}
        </div>

        {/* Posts List */}
        {data?.posts?.length ? (
          <div className="space-y-3">
            {data.posts.map((post, i) => (
              <motion.div
                key={post._id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
                className="bg-card border border-border rounded-2xl p-4 md:p-5 hover:shadow-md transition-shadow"
              >
                <div className="flex flex-col md:flex-row md:items-center gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start gap-2 mb-2">
                      <h3 className="font-semibold flex-1">{post.title}</h3>
                      <StatusBadge status={post.status} />
                    </div>
                    {post.rejectionReason && (
                      <div className="mb-2 p-2 rounded-lg bg-red-500/10 text-red-600 text-xs">
                        <strong>Rejection reason:</strong> {post.rejectionReason}
                      </div>
                    )}
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Eye className="w-3 h-3" /> {post.views} views
                      </span>
                      <span className="flex items-center gap-1">
                        <Heart className="w-3 h-3" /> {post.likes.length} likes
                      </span>
                      <span>{formatDate(post.updatedAt)}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {post.status === "approved" && (
                      <Link
                        href={`/blog/${post.slug}`}
                        className="p-2 rounded-lg hover:bg-secondary transition-colors"
                        title="View"
                      >
                        <Eye className="w-4 h-4" />
                      </Link>
                    )}
                    <Link
                      href={`/dashboard/posts/${post._id}/edit`}
                      className="p-2 rounded-lg hover:bg-secondary transition-colors"
                      title="Edit"
                    >
                      <Edit2 className="w-4 h-4" />
                    </Link>
                    <button
                      onClick={() => handleDelete(post._id)}
                      className="p-2 rounded-lg hover:bg-destructive/10 hover:text-destructive transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="bg-card border border-border rounded-2xl p-12 text-center">
            <FileText className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
            <h3 className="font-semibold mb-1">No posts found</h3>
            <p className="text-sm text-muted-foreground mb-4">
              {filterStatus
                ? `You have no ${filterStatus} posts`
                : "Start writing your first story"}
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
