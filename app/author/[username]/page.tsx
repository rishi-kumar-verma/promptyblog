"use client";

import { useParams } from "next/navigation";
import useSWR from "swr";
import { motion } from "framer-motion";
import { Calendar, FileText } from "lucide-react";
import { BlogCard, type BlogPostCard } from "@/components/blog/BlogCard";
import { formatDate } from "@/lib/utils";

interface AuthorData {
  user: {
    _id: string;
    name: string;
    username: string;
    avatar?: string;
    bio?: string;
    role: string;
    createdAt: string;
  };
}

export default function AuthorPage() {
  const params = useParams();
  const username = params?.username as string;

  const { data: authorData } = useSWR<AuthorData>(
    username ? `/api/users/username/${username}` : null
  );

  const { data: postsData } = useSWR<{ posts: BlogPostCard[] }>(
    authorData?.user?._id
      ? `/api/posts?author=${authorData.user._id}&status=approved`
      : null
  );

  if (!authorData?.user) {
    return (
      <div className="container mx-auto p-8 text-center">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    );
  }

  const user = authorData.user;

  return (
    <div className="container mx-auto px-4 md:px-6 py-8">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        {/* Profile Header */}
        <div className="bg-card border border-border rounded-2xl p-6 md:p-8 mb-8">
          <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-3xl font-bold flex-shrink-0">
              {user.name[0]?.toUpperCase()}
            </div>
            <div className="flex-1 text-center md:text-left">
              <div className="flex flex-col md:flex-row md:items-center gap-2 mb-2">
                <h1 className="text-2xl md:text-3xl font-bold">{user.name}</h1>
                <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary capitalize self-center md:self-auto">
                  {user.role}
                </span>
              </div>
              <p className="text-muted-foreground mb-3">@{user.username}</p>
              {user.bio && <p className="mb-4 max-w-2xl">{user.bio}</p>}
              <div className="flex items-center justify-center md:justify-start gap-4 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  Joined {formatDate(user.createdAt)}
                </span>
                <span className="flex items-center gap-1">
                  <FileText className="w-4 h-4" />
                  {postsData?.posts?.length || 0} posts
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Posts */}
        <h2 className="text-xl font-bold mb-4">Posts by {user.name}</h2>
        {postsData?.posts?.length ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {postsData.posts.map((post, i) => (
              <BlogCard key={post._id} post={post} index={i} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-card border border-border rounded-2xl">
            <FileText className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
            <p className="text-muted-foreground">No posts yet</p>
          </div>
        )}
      </motion.div>
    </div>
  );
}
