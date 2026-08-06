"use client";

import useSWR from "swr";
import { MessageSquare, Trash2 } from "lucide-react";

interface Comment {
  _id: string;
  content: string;
  author?: { name?: string; username?: string };
  post?: { title?: string; slug?: string };
  createdAt: string;
}

export default function AdminCommentsPage() {
  const { data, mutate } = useSWR<{ comments: Comment[] }>("/api/comments?limit=100");
  const comments = data?.comments || [];

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this comment?")) return;
    await fetch(`/api/comments/${id}`, { method: "DELETE" });
    mutate();
  };

  return (
    <div className="p-4 md:p-8">
      <div className="mb-6">
        <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-2">
          <MessageSquare className="w-7 h-7" /> Comments
        </h1>
        <p className="text-muted-foreground mt-1">Moderate user comments across posts</p>
      </div>

      {comments.length === 0 ? (
        <div className="bg-card border border-border rounded-2xl p-12 text-center">
          <MessageSquare className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
          <h3 className="font-semibold mb-1">No comments yet</h3>
          <p className="text-sm text-muted-foreground">Comments will appear here as readers engage</p>
        </div>
      ) : (
        <div className="bg-card border border-border rounded-2xl divide-y divide-border">
          {comments.map((c) => (
            <div key={c._id} className="p-4 flex items-start justify-between gap-4">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
                  <span className="font-medium text-foreground">
                    {c.author?.name || c.author?.username || "Anonymous"}
                  </span>
                  <span>·</span>
                  <span>on {c.post?.title || "post"}</span>
                  <span>·</span>
                  <span>{new Date(c.createdAt).toLocaleDateString()}</span>
                </div>
                <p className="text-sm">{c.content}</p>
              </div>
              <button
                onClick={() => handleDelete(c._id)}
                className="p-2 rounded-lg text-red-500 hover:bg-red-500/10"
                title="Delete"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
