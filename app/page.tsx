"use client";

import Link from "next/link";
import useSWR from "swr";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles, TrendingUp, Users, BookOpen } from "lucide-react";
import { BlogCard, type BlogPostCard } from "@/components/blog/BlogCard";

interface PostsResponse {
  posts: BlogPostCard[];
}

export default function HomePage() {
  const { data: featuredData, isLoading: featuredLoading } = useSWR<PostsResponse>(
    "/api/posts?featured=true&limit=3"
  );
  const { data: latestData, isLoading: latestLoading } = useSWR<PostsResponse>(
    "/api/posts?limit=6"
  );
  const { data: trendingData } = useSWR<PostsResponse>(
    "/api/posts?sort=popular&limit=4"
  );

  return (
    <div className="container mx-auto px-4 md:px-6">
      {/* Hero Section */}
      <section className="py-12 md:py-20 lg:py-28 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
            <Sparkles className="w-4 h-4" />
            Welcome to the future of blogging
          </div>

          <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold mb-6 leading-tight">
            Share your{" "}
            <span className="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 bg-clip-text text-transparent">
              stories
            </span>
            ,
            <br className="hidden md:block" />
            inspire the world
          </h1>

          <p className="text-base md:text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
            Join thousands of creators on Prompty. Write beautiful blogs with
            our rich editor, reach a global audience, and earn recognition.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/register"
              className="w-full sm:w-auto px-8 py-3 rounded-xl bg-primary text-primary-foreground font-medium hover:opacity-90 transition-opacity shadow-lg shadow-primary/25"
            >
              Start Writing
            </Link>
            <Link
              href="/blog"
              className="w-full sm:w-auto px-8 py-3 rounded-xl border border-border font-medium hover:bg-secondary transition-colors flex items-center justify-center gap-2"
            >
              Explore Blogs
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 md:gap-8 max-w-2xl mx-auto mt-16">
            <div>
              <div className="text-2xl md:text-4xl font-bold">10K+</div>
              <div className="text-xs md:text-sm text-muted-foreground mt-1">
                Active Writers
              </div>
            </div>
            <div>
              <div className="text-2xl md:text-4xl font-bold">50K+</div>
              <div className="text-xs md:text-sm text-muted-foreground mt-1">
                Stories Published
              </div>
            </div>
            <div>
              <div className="text-2xl md:text-4xl font-bold">1M+</div>
              <div className="text-xs md:text-sm text-muted-foreground mt-1">
                Monthly Readers
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Featured Posts */}
      {(featuredLoading || (featuredData?.posts?.length ?? 0) > 0) && (
        <section className="py-12">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold flex items-center gap-2">
                <Sparkles className="w-6 h-6 text-primary" />
                Featured Stories
              </h2>
              <p className="text-muted-foreground mt-1 text-sm md:text-base">
                Hand-picked stories by our editorial team
              </p>
            </div>
            <Link
              href="/blog?featured=true"
              className="hidden md:flex items-center gap-1 text-sm font-medium text-primary hover:underline"
            >
              See all <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {featuredLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="aspect-[16/12] rounded-2xl bg-secondary animate-pulse"
                />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredData?.posts?.map((post, i) => (
                <BlogCard key={post._id} post={post} variant="featured" index={i} />
              ))}
            </div>
          )}
        </section>
      )}

      {/* Latest + Trending Sidebar Layout */}
      <section className="py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl md:text-3xl font-bold flex items-center gap-2">
                <BookOpen className="w-6 h-6 text-primary" />
                Latest Posts
              </h2>
              <Link
                href="/blog"
                className="text-sm font-medium text-primary hover:underline"
              >
                View all
              </Link>
            </div>

            {latestLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[1, 2, 3, 4].map((i) => (
                  <div
                    key={i}
                    className="aspect-[16/12] rounded-2xl bg-secondary animate-pulse"
                  />
                ))}
              </div>
            ) : latestData?.posts && latestData.posts.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {latestData.posts.map((post, i) => (
                  <BlogCard key={post._id} post={post} index={i} />
                ))}
              </div>
            ) : (
              <div className="text-center py-16 rounded-2xl bg-secondary/30">
                <BookOpen className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
                <h3 className="font-semibold mb-2">No posts yet</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Be the first to share your story
                </p>
                <Link
                  href="/register"
                  className="inline-block px-6 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <aside className="space-y-8">
            <div className="rounded-2xl bg-card border border-border p-5">
              <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-primary" />
                Trending Now
              </h3>
              {trendingData?.posts?.length ? (
                <div className="space-y-2">
                  {trendingData.posts.map((post, i) => (
                    <BlogCard
                      key={post._id}
                      post={post}
                      variant="compact"
                      index={i}
                    />
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No trending posts yet
                </p>
              )}
            </div>

            <div className="rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 p-6 text-white">
              <Users className="w-8 h-8 mb-3" />
              <h3 className="font-bold text-lg mb-2">Become a Creator</h3>
              <p className="text-sm text-white/90 mb-4">
                Share your knowledge and build your audience.
              </p>
              <Link
                href="/register"
                className="inline-block px-4 py-2 rounded-lg bg-white text-indigo-600 text-sm font-medium hover:bg-white/90 transition-colors"
              >
                Join Now
              </Link>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
