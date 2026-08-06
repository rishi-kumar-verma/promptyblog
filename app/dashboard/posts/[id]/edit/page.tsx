"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Save, Send, X, Loader2, Trash2 } from "lucide-react";
import { RichEditor } from "@/components/editor/RichEditor";
import useSWR from "swr";

interface Category {
  _id: string;
  name: string;
  slug: string;
}

interface Tag {
  _id: string;
  name: string;
  slug: string;
}

type EditorJSON = Record<string, unknown>;

const EMPTY_DOC: EditorJSON = {
  type: "doc",
  content: [{ type: "paragraph" }],
};

export default function EditPostPage() {
  const params = useParams();
  const id = params?.id as string;
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [content, setContent] = useState<EditorJSON>(EMPTY_DOC);
  const [excerpt, setExcerpt] = useState("");
  const [coverImage, setCoverImage] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [tagInput, setTagInput] = useState("");
  const [selectedTags, setSelectedTags] = useState<Tag[]>([]);
  const [status, setStatus] = useState("draft");
  const [rejectionReason, setRejectionReason] = useState("");
  const [saving, setSaving] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [loaded, setLoaded] = useState(false);

  const { data: postData } = useSWR<{
    post: {
      title: string;
      content: EditorJSON;
      excerpt: string;
      coverImage: string;
      category?: { _id: string };
      tags: Tag[];
      status: string;
      rejectionReason?: string;
    };
  }>(id ? `/api/posts/${id}` : null);

  const { data: categoriesData } = useSWR<{ categories: Category[] }>(
    "/api/categories"
  );

  useEffect(() => {
    if (postData?.post && !loaded) {
      const p = postData.post;
      setTitle(p.title || "");
      // Guard against legacy empty {} content saved before fix
      const incomingContent =
        p.content && typeof p.content === "object" && "type" in p.content
          ? (p.content as EditorJSON)
          : EMPTY_DOC;
      setContent(incomingContent);
      setExcerpt(p.excerpt || "");
      setCoverImage(p.coverImage || "");
      setCategoryId(p.category?._id || "");
      setSelectedTags(p.tags || []);
      setStatus(p.status);
      setRejectionReason(p.rejectionReason || "");
      setLoaded(true);
    }
  }, [postData, loaded]);

  const handleAddTag = async () => {
    const tagName = tagInput.trim();
    if (!tagName) return;
    try {
      const res = await fetch("/api/tags", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: tagName }),
      });
      const data = await res.json();
      if (data.tag && !selectedTags.find((t) => t._id === data.tag._id)) {
        setSelectedTags([...selectedTags, data.tag]);
        setTagInput("");
      }
    } catch {
      /* ignore */
    }
  };

  const handleUpdate = async (newStatus?: string) => {
    if (newStatus === "pending") setSubmitting(true);
    else setSaving(true);
    setError("");

    try {
      const res = await fetch(`/api/posts/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          content,
          excerpt,
          coverImage,
          category: categoryId || undefined,
          tags: selectedTags.map((t) => t._id),
          status: newStatus || status,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to save");
        return;
      }
      if (newStatus === "pending") {
        router.push("/dashboard/posts");
      } else {
        setStatus(data.post.status);
      }
    } catch {
      setError("Failed to save");
    } finally {
      setSaving(false);
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this post?")) return;
    await fetch(`/api/posts/${id}`, { method: "DELETE" });
    router.push("/dashboard/posts");
  };

  if (!postData) {
    return (
      <div className="container mx-auto p-8">
        <Loader2 className="w-6 h-6 animate-spin mx-auto" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="sticky top-16 z-40 bg-background/95 backdrop-blur-md border-b border-border">
        <div className="container mx-auto px-4 md:px-6">
          <div className="flex items-center justify-between h-14">
            <div className="flex items-center gap-3">
              <button
                onClick={() => router.back()}
                className="p-2 rounded-lg hover:bg-secondary"
              >
                <X className="w-5 h-5" />
              </button>
              <h1 className="font-semibold text-sm md:text-base">Edit Post</h1>
              <span className="text-xs text-muted-foreground capitalize px-2 py-0.5 rounded-full bg-secondary">
                {status}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleDelete}
                className="p-2 rounded-lg hover:bg-destructive/10 hover:text-destructive"
                title="Delete"
              >
                <Trash2 className="w-4 h-4" />
              </button>
              <button
                onClick={() => handleUpdate()}
                disabled={saving}
                className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-lg border border-border hover:bg-secondary text-sm font-medium disabled:opacity-50"
              >
                {saving ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                Save
              </button>
              {status !== "approved" && (
                <button
                  onClick={() => handleUpdate("pending")}
                  disabled={submitting}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 disabled:opacity-50"
                >
                  {submitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                  <span className="hidden sm:inline">Submit for Review</span>
                  <span className="sm:hidden">Submit</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 md:px-6 py-6 max-w-4xl">
        {error && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mb-4 p-3 rounded-lg bg-destructive/10 text-destructive text-sm"
          >
            {error}
          </motion.div>
        )}

        {status === "rejected" && rejectionReason && (
          <div className="mb-4 p-4 rounded-xl bg-red-500/10 border border-red-500/20">
            <p className="font-medium text-red-600 mb-1">Rejection Reason</p>
            <p className="text-sm">{rejectionReason}</p>
          </div>
        )}

        <input
          type="text"
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full text-3xl md:text-5xl font-bold bg-transparent focus:outline-none mb-3"
        />

        <textarea
          placeholder="Excerpt..."
          value={excerpt}
          onChange={(e) => setExcerpt(e.target.value)}
          rows={2}
          className="w-full text-lg text-muted-foreground bg-transparent focus:outline-none mb-6 resize-none"
        />

        {loaded && (
          <RichEditor content={content} onChange={(json) => setContent(json)} />
        )}

        <div className="mt-8 space-y-6 pb-12">
          <div>
            <label className="block text-sm font-medium mb-2">Cover Image URL</label>
            <input
              type="text"
              value={coverImage}
              onChange={(e) => setCoverImage(e.target.value)}
              placeholder="https://..."
              className="w-full h-11 px-4 rounded-lg bg-secondary border border-transparent focus:border-primary focus:bg-background focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Category</label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full h-11 px-4 rounded-lg bg-secondary border border-transparent focus:border-primary focus:bg-background focus:outline-none"
            >
              <option value="">No category</option>
              {categoriesData?.categories?.map((cat) => (
                <option key={cat._id} value={cat._id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Tags</label>
            <div className="flex flex-wrap gap-2 mb-2">
              {selectedTags.map((tag) => (
                <span
                  key={tag._id}
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm"
                >
                  {tag.name}
                  <button
                    onClick={() =>
                      setSelectedTags(selectedTags.filter((t) => t._id !== tag._id))
                    }
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
            <input
              type="text"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAddTag();
                }
              }}
              placeholder="Type and press Enter"
              className="w-full h-11 px-4 rounded-lg bg-secondary border border-transparent focus:border-primary focus:bg-background focus:outline-none"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
