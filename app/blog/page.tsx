"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import useSWR from "swr";
import { motion } from "framer-motion";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { BlogCard, type BlogPostCard } from "@/components/blog/BlogCard";
import { cn } from "@/lib/utils";

interface PostsResponse {
  posts: BlogPostCard[];
  pagination: {
    page: number;
    total: number;
    totalPages: number;
  };
}

function BlogListContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [sort, setSort] = useState(searchParams.get("sort") || "newest");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const s = searchParams.get("search") || "";
    setSearch(s);
  }, [searchParams]);

  const buildUrl = () => {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (sort && sort !== "newest") params.set("sort", sort);
    if (page > 1) params.set("page", page.toString());
    params.set("limit", "12");
    return `/api/posts?${params.toString()}`;
  };

  const { data, isLoading } = useSWR<PostsResponse>(buildUrl());

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    router.push(`/blog?${params.toString()}`);
  };

  const sortOptions = [
    { value: "newest", label: "Newest" },
    { value: "popular", label: "Most Viewed" },
    { value: "liked", label: "Most Liked" },
  ];

  return (
    <div className="container mx-auto px-4 md:px-6 py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="mb-6">
          <h1 className="text-3xl md:text-4xl font-bold mb-2">Explore Blogs</h1>
          <p className="text-muted-foreground">
            Discover stories from creators around the world
          </p>
        </div>

        {/* Search & Filters */}
        <div className="flex flex-col md:flex-row gap-3 mb-6">
          <form onSubmit={handleSearch} className="flex-1">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search blogs, topics, or authors..."
                className="w-full h-12 pl-12 pr-12 rounded-xl bg-secondary border border-transparent focus:border-primary focus:bg-background focus:outline-none transition-colors"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    router.push("/blog");
                  }}
                  className="absolute right-4 top-1/2 -translate-y-1/2 p-1 hover:bg-background rounded-lg"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </form>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            <SlidersHorizontal className="w-4 h-4 text-muted-foreground flex-shrink-0" />
            {sortOptions.map((opt) => (
              <button
                key={opt.value}
                onClick={() => setSort(opt.value)}
                className={cn(
                  "px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors",
                  sort === opt.value
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary hover:bg-secondary/70"
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Posts Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="aspect-[16/12] rounded-2xl bg-secondary animate-pulse"
              />
            ))}
          </div>
        ) : data?.posts?.length ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {data.posts.map((post, i) => (
                <BlogCard key={post._id} post={post} index={i} />
              ))}
            </div>

            {/* Pagination */}
            {data.pagination.totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-12">
                <button
                  onClick={() => setPage(Math.max(1, page - 1))}
                  disabled={page === 1}
                  className="px-4 py-2 rounded-lg border border-border disabled:opacity-50 hover:bg-secondary"
                >
                  Previous
                </button>
                <span className="text-sm text-muted-foreground px-3">
                  Page {data.pagination.page} of {data.pagination.totalPages}
                </span>
                <button
                  onClick={() => setPage(page + 1)}
                  disabled={page >= data.pagination.totalPages}
                  className="px-4 py-2 rounded-lg border border-border disabled:opacity-50 hover:bg-secondary"
                >
                  Next
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-20">
            <Search className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
            <h3 className="font-semibold mb-2">No posts found</h3>
            <p className="text-sm text-muted-foreground">
              Try adjusting your search or filters
            </p>
          </div>
        )}
      </motion.div>
    </div>
  );
}

export default function BlogListPage() {
  return (
    <Suspense fallback={<div className="container mx-auto p-8">Loading...</div>}>
      <BlogListContent />
    </Suspense>
  );
}
