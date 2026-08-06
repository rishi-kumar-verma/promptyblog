"use client";

import Link from "next/link";
import Image from "next/image";
import { Heart, Eye, Clock, BookmarkPlus } from "lucide-react";
import { motion } from "framer-motion";
import { formatDate } from "@/lib/utils";

export interface BlogPostCard {
  _id: string;
  title: string;
  slug: string;
  excerpt: string;
  coverImage?: string;
  author: {
    _id: string;
    name: string;
    username: string;
    avatar?: string;
  };
  category?: {
    name: string;
    slug: string;
  };
  tags?: Array<{ name: string; slug: string }>;
  readingTime: number;
  views: number;
  likes: string[];
  publishedAt?: string;
  createdAt: string;
}

interface BlogCardProps {
  post: BlogPostCard;
  variant?: "default" | "featured" | "compact";
  index?: number;
}

export function BlogCard({ post, variant = "default", index = 0 }: BlogCardProps) {
  if (variant === "featured") {
    return (
      <motion.article
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: index * 0.1 }}
        className="group relative overflow-hidden rounded-2xl bg-card border border-border hover:shadow-2xl hover:shadow-primary/10 transition-all duration-300"
      >
        <Link href={`/blog/${post.slug}`} className="block">
          <div className="relative aspect-[16/9] overflow-hidden bg-secondary">
            {post.coverImage ? (
              <Image
                src={post.coverImage}
                alt={post.title}
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-500"
                sizes="(max-width: 768px) 100vw, 50vw"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-indigo-500/20 via-purple-500/20 to-pink-500/20" />
            )}
            {post.category && (
              <div className="absolute top-4 left-4">
                <span className="px-3 py-1 rounded-full bg-background/90 backdrop-blur-sm text-xs font-medium">
                  {post.category.name}
                </span>
              </div>
            )}
          </div>

          <div className="p-6">
            <h2 className="text-xl md:text-2xl font-bold mb-2 line-clamp-2 group-hover:text-primary transition-colors">
              {post.title}
            </h2>
            <p className="text-muted-foreground line-clamp-2 mb-4 text-sm md:text-base">
              {post.excerpt}
            </p>

            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-xs font-semibold">
                  {post.author.name[0]?.toUpperCase()}
                </div>
                <div>
                  <p className="font-medium text-xs">{post.author.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatDate(post.publishedAt || post.createdAt)}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {post.readingTime}m
                </span>
                <span className="flex items-center gap-1">
                  <Eye className="w-3 h-3" />
                  {post.views}
                </span>
                <span className="flex items-center gap-1">
                  <Heart className="w-3 h-3" />
                  {post.likes.length}
                </span>
              </div>
            </div>
          </div>
        </Link>
      </motion.article>
    );
  }

  if (variant === "compact") {
    return (
      <motion.article
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: index * 0.05 }}
      >
        <Link
          href={`/blog/${post.slug}`}
          className="flex gap-4 p-3 rounded-xl hover:bg-secondary transition-colors group"
        >
          <div className="relative w-20 h-20 md:w-24 md:h-24 flex-shrink-0 rounded-lg overflow-hidden bg-secondary">
            {post.coverImage ? (
              <Image
                src={post.coverImage}
                alt={post.title}
                fill
                className="object-cover"
                sizes="96px"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-indigo-500/20 to-purple-500/20" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-sm md:text-base line-clamp-2 group-hover:text-primary transition-colors">
              {post.title}
            </h3>
            <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
              <span>{post.author.name}</span>
              <span>·</span>
              <span>{post.readingTime} min read</span>
            </div>
          </div>
        </Link>
      </motion.article>
    );
  }

  // default variant
  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
      className="group flex flex-col rounded-2xl bg-card border border-border overflow-hidden hover:shadow-xl hover:shadow-primary/5 transition-all duration-300"
    >
      <Link href={`/blog/${post.slug}`} className="block">
        <div className="relative aspect-[16/10] overflow-hidden bg-secondary">
          {post.coverImage ? (
            <Image
              src={post.coverImage}
              alt={post.title}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-500"
              sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-indigo-500/20 via-purple-500/20 to-pink-500/20 flex items-center justify-center">
              <span className="text-5xl font-bold opacity-20">
                {post.title[0]?.toUpperCase()}
              </span>
            </div>
          )}
        </div>
      </Link>

      <div className="flex flex-col flex-1 p-5">
        {post.category && (
          <Link
            href={`/category/${post.category.slug}`}
            className="text-xs font-medium text-primary mb-2 hover:underline"
          >
            {post.category.name}
          </Link>
        )}

        <Link href={`/blog/${post.slug}`}>
          <h3 className="font-bold text-lg mb-2 line-clamp-2 group-hover:text-primary transition-colors">
            {post.title}
          </h3>
        </Link>

        <p className="text-sm text-muted-foreground line-clamp-2 mb-4 flex-1">
          {post.excerpt}
        </p>

        <div className="flex items-center justify-between mt-auto pt-4 border-t border-border">
          <Link
            href={`/author/${post.author.username}`}
            className="flex items-center gap-2 group/author"
          >
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-xs font-semibold">
              {post.author.name[0]?.toUpperCase()}
            </div>
            <span className="text-xs font-medium group-hover/author:text-primary transition-colors">
              {post.author.name}
            </span>
          </Link>

          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {post.readingTime}m
            </span>
            <button className="p-1.5 rounded-lg hover:bg-secondary transition-colors">
              <BookmarkPlus className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </motion.article>
  );
}
