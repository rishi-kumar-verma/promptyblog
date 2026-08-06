"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Save,
  Send,
  Image as ImageIcon,
  X,
  Loader2,
  Check,
  Clock,
  Type,
  Hash,
  FolderTree,
  Settings2,
  Sparkles,
} from "lucide-react";
import { RichEditor } from "@/components/editor/RichEditor";
import useSWR from "swr";

interface Category { _id: string; name: string; slug: string }
interface Tag { _id: string; name: string; slug: string }

type EditorJSON = Record<string, unknown>;

const EMPTY_DOC: EditorJSON = { type: "doc", content: [{ type: "paragraph" }] };

function extractText(node: unknown): string {
  if (!node || typeof node !== "object") return "";
  const n = node as { text?: string; content?: unknown[] };
  let text = n.text || "";
  if (Array.isArray(n.content)) for (const c of n.content) text += " " + extractText(c);
  return text;
}

function isContentEmpty(content: EditorJSON | null | undefined): boolean {
  if (!content) return true;
  const docContent = (content as { content?: unknown[] }).content;
  if (!Array.isArray(docContent) || docContent.length === 0) return true;
  return docContent.every((node) => {
    const n = node as { type?: string; content?: unknown[] };
    if (n.type !== "paragraph") return false;
    return !n.content || n.content.length === 0;
  });
}

function ChecklistItem({ done, label, optional }: { done: boolean; label: string; optional?: boolean }) {
  return (
    <li className="flex items-center gap-2 text-xs">
      <div className={`w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0 ${done ? "bg-green-500 text-white" : "bg-secondary border border-border"}`}>
        {done && <Check className="w-2.5 h-2.5" />}
      </div>
      <span className={done ? "" : "text-muted-foreground"}>
        {label}
        {optional && <span className="text-muted-foreground/60 ml-1">(optional)</span>}
      </span>
    </li>
  );
}

export default function NewPostPage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState<EditorJSON>(EMPTY_DOC);
  const [excerpt, setExcerpt] = useState("");
  const [coverImage, setCoverImage] = useState("");
  const [coverImageInput, setCoverImageInput] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [tagInput, setTagInput] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [savedTags, setSavedTags] = useState<Tag[]>([]);
  const [saving, setSaving] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [draftId, setDraftId] = useState<string | null>(null);
  const [showSettings, setShowSettings] = useState(false);

  const latest = useRef({ title, content, excerpt, coverImage, categoryId, selectedTags, draftId });
  latest.current = { title, content, excerpt, coverImage, categoryId, selectedTags, draftId };

  const { data: categoriesData } = useSWR<{ categories: Category[] }>("/api/categories");

  const stats = useMemo(() => {
    const text = extractText(content).trim();
    const words = text ? text.split(/\s+/).filter(Boolean).length : 0;
    const chars = text.length;
    const readTime = Math.max(1, Math.ceil(words / 200));
    return { words, chars, readTime };
  }, [content]);

  const canSubmit = !!title.trim() && !isContentEmpty(content);

  const persistDraft = async (): Promise<string | null> => {
    const s = latest.current;
    if (!s.title.trim()) return null;
    const body = JSON.stringify({
      title: s.title,
      content: s.content,
      excerpt: s.excerpt || s.title.slice(0, 200),
      coverImage: s.coverImage,
      category: s.categoryId || undefined,
      tags: s.selectedTags,
      status: "draft",
    });
    const res = s.draftId
      ? await fetch(`/api/posts/${s.draftId}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body })
      : await fetch("/api/posts", { method: "POST", headers: { "Content-Type": "application/json" }, body });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Failed to save");
    const newId = data.post?._id as string | undefined;
    if (newId && !s.draftId) setDraftId(newId);
    return newId || s.draftId;
  };

  const handleSaveDraft = async () => {
    if (!title.trim()) return setError("Please enter a title first");
    setSaving(true);
    setError("");
    try {
      await persistDraft();
      setLastSaved(new Date());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  const handleSubmit = async () => {
    if (!title.trim()) return setError("Please enter a title");
    if (isContentEmpty(content)) return setError("Please write some content before submitting");
    setSubmitting(true);
    setError("");
    try {
      const id = await persistDraft();
      const targetId = id || draftId;
      if (!targetId) throw new Error("Could not create draft");
      const res = await fetch(`/api/posts/${targetId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "pending" }),
      });
      const data = await res.json();
      if (!res.ok) return setError(data.error || "Failed to submit");
      router.push("/dashboard/posts");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to submit");
    } finally {
      setSubmitting(false);
    }
  };

  // Auto-save every 20s
  useEffect(() => {
    const interval = setInterval(async () => {
      if (!latest.current.title.trim()) return;
      try {
        await persistDraft();
        setLastSaved(new Date());
      } catch { /* silent */ }
    }, 20000);
    return () => clearInterval(interval);
  }, []);

  // Cmd/Ctrl+S to save
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "s") {
        e.preventDefault();
        handleSaveDraft();
      }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAddTag = async () => {
    const name = tagInput.trim();
    if (!name) return;
    try {
      const res = await fetch("/api/tags", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      const data = await res.json();
      if (data.tag && !selectedTags.includes(data.tag._id)) {
        setSelectedTags([...selectedTags, data.tag._id]);
        setSavedTags([...savedTags, data.tag]);
      }
      setTagInput("");
    } catch { /* ignore */ }
  };

  const handleRemoveTag = (id: string) => {
    setSelectedTags(selectedTags.filter((t) => t !== id));
    setSavedTags(savedTags.filter((t) => t._id !== id));
  };

  const applyCoverImage = () => {
    const url = coverImageInput.trim();
    if (url) setCoverImage(url);
  };

  const saveStatus = saving
    ? { text: "Saving…", Icon: Loader2, spin: true }
    : lastSaved
      ? { text: `Saved ${lastSaved.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`, Icon: Check, spin: false }
      : { text: "Not saved yet", Icon: Clock, spin: false };

  const MetadataPanel = (
    <div className="space-y-6">
      <div>
        <label className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-muted-foreground mb-2">
          <ImageIcon className="w-3.5 h-3.5" /> Cover image
        </label>
        {coverImage ? (
          <div className="relative aspect-[16/9] rounded-xl overflow-hidden bg-secondary group">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={coverImage} alt="Cover" className="w-full h-full object-cover" />
            <button
              onClick={() => { setCoverImage(""); setCoverImageInput(""); }}
              className="absolute top-2 right-2 p-1.5 rounded-lg bg-background/90 hover:bg-background"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            <input
              type="url"
              value={coverImageInput}
              onChange={(e) => setCoverImageInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); applyCoverImage(); } }}
              placeholder="Paste image URL..."
              className="w-full px-3 py-2 rounded-lg bg-background border border-border text-sm focus:outline-none focus:border-primary"
            />
            <button
              type="button"
              onClick={applyCoverImage}
              disabled={!coverImageInput.trim()}
              className="w-full py-2 rounded-lg border border-dashed border-border text-sm font-medium hover:bg-secondary disabled:opacity-50"
            >
              Add cover
            </button>
          </div>
        )}
      </div>

      <div>
        <label className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-muted-foreground mb-2">
          <Type className="w-3.5 h-3.5" /> Excerpt
        </label>
        <textarea
          value={excerpt}
          onChange={(e) => setExcerpt(e.target.value)}
          rows={3}
          maxLength={280}
          placeholder="A short summary that appears in listings…"
          className="w-full px-3 py-2 rounded-lg bg-background border border-border text-sm focus:outline-none focus:border-primary resize-none"
        />
        <p className="text-[10px] text-muted-foreground text-right mt-1">{excerpt.length}/280</p>
      </div>

      <div>
        <label className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-muted-foreground mb-2">
          <FolderTree className="w-3.5 h-3.5" /> Category
        </label>
        <select
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          className="w-full px-3 py-2 rounded-lg bg-background border border-border text-sm focus:outline-none focus:border-primary"
        >
          <option value="">Choose a category</option>
          {categoriesData?.categories?.map((c) => (
            <option key={c._id} value={c._id}>{c.name}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-muted-foreground mb-2">
          <Hash className="w-3.5 h-3.5" /> Tags
        </label>
        <div className="flex flex-wrap gap-1.5 mb-2">
          {savedTags.map((t) => (
            <span key={t._id} className="inline-flex items-center gap-1 pl-2.5 pr-1 py-1 rounded-full bg-primary/10 text-primary text-xs">
              #{t.name}
              <button onClick={() => handleRemoveTag(t._id)} className="hover:bg-primary/20 rounded-full p-0.5">
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>
        <input
          type="text"
          value={tagInput}
          onChange={(e) => setTagInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); handleAddTag(); } }}
          placeholder="Type and press Enter"
          className="w-full px-3 py-2 rounded-lg bg-background border border-border text-sm focus:outline-none focus:border-primary"
        />
      </div>

      <div className="pt-4 border-t border-border">
        <div className="grid grid-cols-3 gap-2 text-center">
          <div>
            <div className="text-lg font-bold">{stats.words.toLocaleString()}</div>
            <div className="text-[10px] uppercase tracking-wider text-muted-foreground">words</div>
          </div>
          <div>
            <div className="text-lg font-bold">{stats.chars.toLocaleString()}</div>
            <div className="text-[10px] uppercase tracking-wider text-muted-foreground">chars</div>
          </div>
          <div>
            <div className="text-lg font-bold">{stats.readTime}m</div>
            <div className="text-[10px] uppercase tracking-wider text-muted-foreground">read</div>
          </div>
        </div>
      </div>

      <div className="pt-4 border-t border-border">
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-2">Ready to publish?</p>
        <ul className="space-y-1.5">
          <ChecklistItem done={!!title.trim()} label="Title" />
          <ChecklistItem done={!isContentEmpty(content)} label="Content" />
          <ChecklistItem done={!!excerpt.trim()} label="Excerpt" optional />
          <ChecklistItem done={!!coverImage} label="Cover image" optional />
          <ChecklistItem done={!!categoryId} label="Category" optional />
          <ChecklistItem done={savedTags.length > 0} label="Tags" optional />
        </ul>
      </div>
    </div>
  );

  const { Icon: SaveIcon } = saveStatus;

  return (
    <div className="min-h-screen bg-background">
      {/* Top Bar */}
      <div className="sticky top-16 z-40 bg-background/95 backdrop-blur-md border-b border-border">
        <div className="mx-auto px-3 md:px-6 max-w-[1600px]">
          <div className="flex items-center justify-between h-14 gap-3">
            <div className="flex items-center gap-2 md:gap-3 min-w-0 flex-1">
              <button onClick={() => router.back()} className="p-2 rounded-lg hover:bg-secondary flex-shrink-0" title="Close">
                <X className="w-5 h-5" />
              </button>
              <div className="min-w-0">
                <h1 className="font-semibold text-sm md:text-base truncate">New Story</h1>
                <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                  <SaveIcon className={`w-3 h-3 ${saveStatus.spin ? "animate-spin" : ""}`} />
                  <span className="truncate">{saveStatus.text}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-shrink-0">
              <button
                onClick={() => setShowSettings(true)}
                className="lg:hidden p-2 rounded-lg hover:bg-secondary"
                title="Post settings"
              >
                <Settings2 className="w-5 h-5" />
              </button>
              <button
                onClick={handleSaveDraft}
                disabled={saving || !title.trim()}
                className="hidden sm:flex items-center gap-2 px-3 md:px-4 py-2 rounded-lg border border-border hover:bg-secondary text-sm font-medium disabled:opacity-50"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                <span className="hidden md:inline">Save draft</span>
              </button>
              <button
                onClick={handleSubmit}
                disabled={submitting || !canSubmit}
                className="flex items-center gap-2 px-3 md:px-4 py-2 rounded-lg bg-primary text-primary-foreground hover:opacity-90 text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                <span className="hidden sm:inline">Submit for review</span>
                <span className="sm:hidden">Submit</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="mx-auto px-3 md:px-6 max-w-[1600px] pt-3"
          >
            <div className="p-3 rounded-lg bg-destructive/10 text-destructive text-sm flex items-center justify-between border border-destructive/20">
              <span>{error}</span>
              <button onClick={() => setError("")} className="hover:opacity-70">
                <X className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mx-auto px-3 md:px-6 py-6 max-w-[1600px]">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6">
          <div className="min-w-0">
            {coverImage && (
              <div className="relative aspect-[16/7] rounded-2xl overflow-hidden bg-secondary mb-6 group">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={coverImage} alt="Cover" className="w-full h-full object-cover" />
                <button
                  onClick={() => { setCoverImage(""); setCoverImageInput(""); }}
                  className="absolute top-3 right-3 p-2 rounded-lg bg-background/80 hover:bg-background opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            <input
              type="text"
              placeholder="Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              autoFocus
              className="w-full text-3xl md:text-5xl font-bold bg-transparent focus:outline-none mb-6 placeholder:text-muted-foreground/40 leading-tight"
            />

            <RichEditor
              content={content}
              onChange={(json) => setContent(json)}
              placeholder="Tell your story…"
            />

            <div className="mt-4 text-xs text-muted-foreground flex items-center gap-2 justify-center">
              <Sparkles className="w-3 h-3" />
              <span>
                Auto-saves every 20 seconds · Press <kbd className="px-1.5 py-0.5 bg-secondary rounded text-[10px] font-mono">⌘S</kbd> to save now
              </span>
            </div>
          </div>

          <aside className="hidden lg:block">
            <div className="sticky top-32">
              <div className="bg-card border border-border rounded-2xl p-5">
                <h2 className="font-semibold text-sm mb-4 flex items-center gap-2">
                  <Settings2 className="w-4 h-4" /> Post settings
                </h2>
                {MetadataPanel}
              </div>
            </div>
          </aside>
        </div>
      </div>

      <AnimatePresence>
        {showSettings && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowSettings(false)}
              className="lg:hidden fixed inset-0 z-50 bg-black/50"
            />
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 220 }}
              className="lg:hidden fixed top-0 right-0 bottom-0 z-50 w-[85%] max-w-sm bg-background border-l border-border overflow-y-auto"
            >
              <div className="sticky top-0 bg-background/95 backdrop-blur-md border-b border-border p-4 flex items-center justify-between">
                <h2 className="font-semibold flex items-center gap-2">
                  <Settings2 className="w-4 h-4" /> Post settings
                </h2>
                <button onClick={() => setShowSettings(false)} className="p-1.5 rounded-lg hover:bg-secondary">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-4">{MetadataPanel}</div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
