"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { useSession } from "next-auth/react";
import useSWR from "swr";
import { motion } from "framer-motion";
import {
  Heart,
  Eye,
  Clock,
  Share2,
  Bookmark,
  MessageCircle,
  ChevronLeft,
  Send,
} from "lucide-react";
import { formatDate, cn } from "@/lib/utils";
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

interface PostData {
  post: {
    _id: string;
    title: string;
    slug: string;
    content: object;
    excerpt: string;
    coverImage?: string;
    author: {
      _id: string;
      name: string;
      username: string;
      avatar?: string;
      bio?: string;
    };
    category?: { name: string; slug: string };
    tags?: Array<{ name: string; slug: string }>;
    readingTime: number;
    views: number;
    likes: string[];
    publishedAt?: string;
    createdAt: string;
  };
}

interface Comment {
  _id: string;
  content: string;
  author: { _id: string; name: string; username: string; avatar?: string };
  createdAt: string;
}

export default function PostPage() {
  const params = useParams();
  const slug = params?.slug as string;
  const { data: session } = useSession();
  const [readProgress, setReadProgress] = useState(0);

  const { data, mutate } = useSWR<PostData>(slug ? `/api/posts/${slug}` : null);
  const { data: commentsData, mutate: mutateComments } = useSWR<{
    comments: Comment[];
  }>(data?.post?._id ? `/api/comments?postId=${data.post._id}` : null);

  const [liked, setLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(0);
  const [commentText, setCommentText] = useState("");
  const [submittingComment, setSubmittingComment] = useState(false);

  useEffect(() => {
    if (data?.post && session?.user) {
      setLiked(data.post.likes.includes(session.user.id));
      setLikesCount(data.post.likes.length);
    } else if (data?.post) {
      setLikesCount(data.post.likes.length);
    }
  }, [data, session]);

  useEffect(() => {
    const handleScroll = () => {
      const article = document.getElementById("article");
      if (!article) return;
      const rect = article.getBoundingClientRect();
      const total = article.scrollHeight - window.innerHeight;
      const scrolled = window.scrollY - article.offsetTop;
      const progress = Math.min(100, Math.max(0, (scrolled / total) * 100));
      setReadProgress(progress);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleLike = async () => {
    if (!session) {
      window.location.href = "/login";
      return;
    }
    // optimistic update
    setLiked(!liked);
    setLikesCount(liked ? likesCount - 1 : likesCount + 1);

    try {
      const res = await fetch(`/api/posts/${data?.post._id}/like`, {
        method: "POST",
      });
      const result = await res.json();
      setLiked(result.liked);
      setLikesCount(result.likesCount);
      mutate();
    } catch {
      // revert
      setLiked(liked);
      setLikesCount(likesCount);
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: data?.post.title,
          text: data?.post.excerpt,
          url: window.location.href,
        });
      } catch {
        // user cancelled
      }
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert("Link copied!");
    }
  };

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session) {
      window.location.href = "/login";
      return;
    }
    if (!commentText.trim()) return;

    setSubmittingComment(true);
    try {
      await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: commentText,
          postId: data?.post._id,
        }),
      });
      setCommentText("");
      mutateComments();
    } finally {
      setSubmittingComment(false);
    }
  };

  if (!data?.post) {
    return (
      <div className="container mx-auto px-4 py-20">
        <div className="max-w-3xl mx-auto space-y-4">
          <div className="h-8 bg-secondary rounded-lg w-2/3 animate-pulse" />
          <div className="h-4 bg-secondary rounded w-1/3 animate-pulse" />
          <div className="aspect-video bg-secondary rounded-2xl animate-pulse" />
          <div className="space-y-2">
            <div className="h-4 bg-secondary rounded animate-pulse" />
            <div className="h-4 bg-secondary rounded animate-pulse" />
            <div className="h-4 bg-secondary rounded w-3/4 animate-pulse" />
          </div>
        </div>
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
      // StarterKit already includes Link, Underline, Bold, Italic, etc.
      StarterKit,
      ImageExt,
      Highlight.configure({ multicolor: true }),
      TextStyle,
      Color,
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      Table,
      TableRow,
      TableHeader,
      TableCell,
      TaskList,
      TaskItem,
      Youtube,
    ]);
  } catch {
    htmlContent = "<p class='text-muted-foreground italic'>Unable to render content.</p>";
  }

  return (
    <>
      {/* Reading Progress */}
      <div className="fixed top-16 left-0 right-0 z-40 h-1 bg-secondary">
        <motion.div
          className="h-full bg-gradient-to-r from-indigo-500 to-purple-600"
          animate={{ width: `${readProgress}%` }}
          transition={{ duration: 0.1 }}
        />
      </div>

      <article id="article" className="container mx-auto px-4 md:px-6 py-6 md:py-12 max-w-3xl">
        <Link
          href="/blog"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-6"
        >
          <ChevronLeft className="w-4 h-4" /> Back to blog
        </Link>

        {/* Header */}
        <header className="mb-8">
          {post.category && (
            <Link
              href={`/category/${post.category.slug}`}
              className="inline-block text-sm font-medium text-primary mb-3 hover:underline"
            >
              {post.category.name}
            </Link>
          )}

          <h1 className="text-3xl md:text-5xl font-bold mb-4 leading-tight">
            {post.title}
          </h1>

          {post.excerpt && (
            <p className="text-lg md:text-xl text-muted-foreground mb-6">
              {post.excerpt}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-border">
            <Link
              href={`/author/${post.author.username}`}
              className="flex items-center gap-3 group"
            >
              <div className="w-11 h-11 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-semibold">
                {post.author.name[0]?.toUpperCase()}
              </div>
              <div>
                <p className="font-semibold text-sm group-hover:text-primary transition-colors">
                  {post.author.name}
                </p>
                <p className="text-xs text-muted-foreground">
                  {formatDate(post.publishedAt || post.createdAt)} ·{" "}
                  {post.readingTime} min read
                </p>
              </div>
            </Link>

            <div className="flex items-center gap-1">
              <button
                onClick={handleLike}
                className={cn(
                  "flex items-center gap-1.5 px-3 py-2 rounded-lg hover:bg-secondary transition-colors text-sm",
                  liked && "text-red-500"
                )}
              >
                <Heart className={cn("w-4 h-4", liked && "fill-current")} />
                <span>{likesCount}</span>
              </button>
              <button
                onClick={handleShare}
                className="p-2 rounded-lg hover:bg-secondary transition-colors"
              >
                <Share2 className="w-4 h-4" />
              </button>
              <button className="p-2 rounded-lg hover:bg-secondary transition-colors">
                <Bookmark className="w-4 h-4" />
              </button>
              <span className="flex items-center gap-1 text-xs text-muted-foreground px-2">
                <Eye className="w-3 h-3" /> {post.views}
              </span>
            </div>
          </div>
        </header>

        {/* Cover Image */}
        {post.coverImage && (
          <div className="relative aspect-[16/9] rounded-2xl overflow-hidden mb-8">
            <Image
              src={post.coverImage}
              alt={post.title}
              fill
              className="object-cover"
              priority
              sizes="(max-width: 768px) 100vw, 768px"
            />
          </div>
        )}

        {/* Content */}
        <div
          className="prose dark:prose-invert max-w-none"
          dangerouslySetInnerHTML={{ __html: htmlContent }}
        />

        {/* Tags */}
        {post.tags && post.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-12 pt-6 border-t border-border">
            {post.tags.map((tag) => (
              <Link
                key={tag.slug}
                href={`/tag/${tag.slug}`}
                className="px-3 py-1 rounded-full bg-secondary text-sm hover:bg-primary hover:text-primary-foreground transition-colors"
              >
                #{tag.name}
              </Link>
            ))}
          </div>
        )}

        {/* Author Bio */}
        <div className="mt-12 p-6 rounded-2xl bg-secondary/30 border border-border">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-semibold text-lg flex-shrink-0">
              {post.author.name[0]?.toUpperCase()}
            </div>
            <div className="flex-1">
              <Link
                href={`/author/${post.author.username}`}
                className="font-semibold hover:text-primary transition-colors"
              >
                {post.author.name}
              </Link>
              <p className="text-sm text-muted-foreground mt-1">
                {post.author.bio || "Writer at Prompty"}
              </p>
            </div>
          </div>
        </div>

        {/* Comments */}
        <section className="mt-12">
          <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
            <MessageCircle className="w-5 h-5" />
            Comments ({commentsData?.comments?.length || 0})
          </h2>

          {session ? (
            <form onSubmit={handleSubmitComment} className="mb-8">
              <div className="flex gap-3">
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-sm font-semibold flex-shrink-0">
                  {session.user.name?.[0]?.toUpperCase()}
                </div>
                <div className="flex-1">
                  <textarea
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="Write a comment..."
                    rows={3}
                    className="w-full p-3 rounded-xl bg-secondary border border-transparent focus:border-primary focus:bg-background focus:outline-none transition-colors resize-none"
                  />
                  <div className="flex justify-end mt-2">
                    <button
                      type="submit"
                      disabled={submittingComment || !commentText.trim()}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 disabled:opacity-50"
                    >
                      <Send className="w-3 h-3" />
                      Post Comment
                    </button>
                  </div>
                </div>
              </div>
            </form>
          ) : (
            <div className="p-6 rounded-xl bg-secondary/50 text-center mb-8">
              <p className="text-sm mb-3">Sign in to leave a comment</p>
              <Link
                href="/login"
                className="inline-block px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium"
              >
                Sign In
              </Link>
            </div>
          )}

          <div className="space-y-4">
            {commentsData?.comments?.map((comment) => (
              <div key={comment._id} className="flex gap-3 p-4 rounded-xl bg-card border border-border">
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-sm font-semibold flex-shrink-0">
                  {comment.author.name[0]?.toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-semibold text-sm">
                      {comment.author.name}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {formatDate(comment.createdAt)}
                    </span>
                  </div>
                  <p className="text-sm">{comment.content}</p>
                </div>
              </div>
            ))}

            {!commentsData?.comments?.length && (
              <p className="text-sm text-muted-foreground text-center py-6">
                No comments yet. Be the first!
              </p>
            )}
          </div>
        </section>
      </article>
    </>
  );
}
