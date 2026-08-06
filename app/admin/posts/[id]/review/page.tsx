"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import useSWR from "swr";
import { motion } from "framer-motion";
import {
  Check,
  X,
  ChevronLeft,
  Star,
  Loader2,
  Clock,
  User,
  Calendar,
} from "lucide-react";
import { generateHTML } from "@tiptap/html";
import StarterKit from "@tiptap/starter-kit";
import ImageExt from "@tiptap/extension-image";
import Highlight from "@tiptap/extension-highlight";
import { TextStyle } from "@tiptap/extension-text-style";
import { Color } from "@tiptap/extension-color";
import TextAlign from "@tiptap/extension-text-align";
import { Table } from "@tiptap/extension-table";
import TableRow from "@tiptap/extension-table-row";
import TableHeader from "@tiptap/extension-table-header";
import TableCell from "@tiptap/extension-table-cell";
import TaskList from "@tiptap/extension-task-list";
import TaskItem from "@tiptap/extension-task-item";
import Youtube from "@tiptap/extension-youtube";
import { formatDate } from "@/lib/utils";

interface PostData {
  post: {
    _id: string;
    title: string;
    content: object;
    excerpt: string;
    coverImage?: string;
    status: string;
    author: { _id: string; name: string; username: string; email: string };
    category?: { name: string };
    tags?: Array<{ name: string }>;
    readingTime: number;
    wordCount: number;
    createdAt: string;
    isFeatured: boolean;
    rejectionReason?: string;
  };
}

export default function ReviewPostPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;
  const [rejectReason, setRejectReason] = useState("");
  const [showRejectForm, setShowRejectForm] = useState(false);
  const [processing, setProcessing] = useState(false);

  const { data, mutate } = useSWR<PostData>(id ? `/api/posts/${id}` : null);

  const handleApprove = async () => {
    setProcessing(true);
    await fetch(`/api/posts/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "approved" }),
    });
    setProcessing(false);
    router.push("/admin/posts");
  };

  const handleReject = async () => {
    if (!rejectReason.trim()) {
      alert("Please provide a reason");
      return;
    }
    setProcessing(true);
    await fetch(`/api/posts/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status: "rejected",
        rejectionReason: rejectReason,
      }),
    });
    setProcessing(false);
    router.push("/admin/posts");
  };

  const handleToggleFeatured = async () => {
    await fetch(`/api/posts/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isFeatured: !data?.post.isFeatured }),
    });
    mutate();
  };

  if (!data?.post) {
    return (
      <div className="container mx-auto p-8 flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin" />
      </div>
    );
  }

  const { post } = data;
  let htmlContent = "";
  const safeContent =
    post.content && typeof post.content === "object" && "type" in post.content
      ? post.content
      : { type: "doc", content: [{ type: "paragraph" }] };
  try {
    htmlContent = generateHTML(safeContent as never, [
      // StarterKit already bundles Link & Underline in v3
      StarterKit, ImageExt,
      Highlight.configure({ multicolor: true }),
      TextStyle, Color,
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      Table, TableRow, TableHeader, TableCell,
      TaskList, TaskItem, Youtube,
    ]);
  } catch {
    htmlContent = "<p class='text-muted-foreground italic'>Unable to render content.</p>";
  }

  return (
    <div className="container mx-auto px-4 md:px-6 py-8 max-w-5xl">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <Link
          href="/admin/posts"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-6"
        >
          <ChevronLeft className="w-4 h-4" /> Back to posts
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2">
            <article className="bg-card border border-border rounded-2xl p-6 md:p-8">
              <div className="mb-4 flex items-center gap-2">
                <span className="text-xs px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-600 inline-flex items-center gap-1">
                  <Clock className="w-3 h-3" /> Awaiting review
                </span>
                {post.isFeatured && (
                  <span className="text-xs px-2.5 py-1 rounded-full bg-primary/10 text-primary inline-flex items-center gap-1">
                    <Star className="w-3 h-3" /> Featured
                  </span>
                )}
              </div>

              <h1 className="text-2xl md:text-4xl font-bold mb-3">
                {post.title}
              </h1>
              {post.excerpt && (
                <p className="text-base text-muted-foreground mb-6">
                  {post.excerpt}
                </p>
              )}

              {post.coverImage && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={post.coverImage}
                  alt={post.title}
                  className="w-full aspect-video object-cover rounded-xl mb-6"
                />
              )}

              <div
                className="prose dark:prose-invert max-w-none"
                dangerouslySetInnerHTML={{ __html: htmlContent }}
              />

              {post.tags && post.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-8 pt-6 border-t border-border">
                  {post.tags.map((tag) => (
                    <span
                      key={tag.name}
                      className="px-3 py-1 rounded-full bg-secondary text-sm"
                    >
                      #{tag.name}
                    </span>
                  ))}
                </div>
              )}
            </article>
          </div>

          {/* Sidebar */}
          <aside className="space-y-4">
            <div className="bg-card border border-border rounded-2xl p-5">
              <h3 className="font-semibold mb-4">Post Info</h3>
              <div className="space-y-3 text-sm">
                <div className="flex items-start gap-2">
                  <User className="w-4 h-4 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="font-medium">{post.author.name}</p>
                    <p className="text-xs text-muted-foreground">
                      @{post.author.username}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Calendar className="w-4 h-4 text-muted-foreground mt-0.5" />
                  <div>
                    <p>{formatDate(post.createdAt)}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 pt-3 border-t border-border">
                  <div>
                    <p className="text-xs text-muted-foreground">Words</p>
                    <p className="font-semibold">{post.wordCount}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Read time</p>
                    <p className="font-semibold">{post.readingTime}m</p>
                  </div>
                </div>
                {post.category && (
                  <div className="pt-3 border-t border-border">
                    <p className="text-xs text-muted-foreground mb-1">Category</p>
                    <p className="font-semibold">{post.category.name}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="bg-card border border-border rounded-2xl p-5">
              <h3 className="font-semibold mb-4">Actions</h3>
              <div className="space-y-2">
                <button
                  onClick={handleApprove}
                  disabled={processing}
                  className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg bg-green-500 text-white font-medium hover:bg-green-600 disabled:opacity-50"
                >
                  {processing ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Check className="w-4 h-4" />
                  )}
                  Approve & Publish
                </button>

                {!showRejectForm ? (
                  <button
                    onClick={() => setShowRejectForm(true)}
                    className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg border border-destructive text-destructive font-medium hover:bg-destructive/10"
                  >
                    <X className="w-4 h-4" />
                    Reject
                  </button>
                ) : (
                  <div className="space-y-2">
                    <textarea
                      value={rejectReason}
                      onChange={(e) => setRejectReason(e.target.value)}
                      placeholder="Reason for rejection..."
                      rows={3}
                      className="w-full p-2 rounded-lg bg-secondary text-sm focus:outline-none focus:ring-2 focus:ring-destructive"
                    />
                    <div className="flex gap-2">
                      <button
                        onClick={handleReject}
                        disabled={processing}
                        className="flex-1 py-2 rounded-lg bg-destructive text-destructive-foreground text-sm font-medium disabled:opacity-50"
                      >
                        Confirm
                      </button>
                      <button
                        onClick={() => {
                          setShowRejectForm(false);
                          setRejectReason("");
                        }}
                        className="px-3 py-2 rounded-lg border border-border text-sm"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}

                <button
                  onClick={handleToggleFeatured}
                  className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg border border-border font-medium hover:bg-secondary text-sm"
                >
                  <Star className={`w-4 h-4 ${post.isFeatured ? "fill-current text-primary" : ""}`} />
                  {post.isFeatured ? "Unfeature" : "Mark as Featured"}
                </button>
              </div>
            </div>
          </aside>
        </div>
      </motion.div>
    </div>
  );
}
