import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Post from "@/models/Post";
import User from "@/models/User";
import Category from "@/models/Category";
import Tag from "@/models/Tag";
import { auth } from "@/lib/auth";

void User;
void Category;
void Tag;

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(req: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    await dbConnect();

    // Try to find by id or slug
    const post = await Post.findOne({
      $or: [{ _id: id.match(/^[0-9a-fA-F]{24}$/) ? id : null }, { slug: id }],
    })
      .populate("author", "name username avatar bio")
      .populate("category", "name slug")
      .populate("tags", "name slug")
      .lean();

    if (!post) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    // Increment views
    await Post.findByIdAndUpdate((post as unknown as { _id: string })._id, {
      $inc: { views: 1 },
    });

    return NextResponse.json({ post });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to fetch post";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const body = await req.json();

    await dbConnect();

    const post = await Post.findById(id);

    if (!post) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    // Check permissions
    const isOwner = post.author.toString() === session.user.id;
    const isAdmin = session.user.role === "admin";

    if (!isOwner && !isAdmin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Admin can change status
    if (isAdmin && body.status !== undefined) {
      post.status = body.status;
      if (body.rejectionReason !== undefined)
        post.rejectionReason = body.rejectionReason;
      if (body.status === "approved" && !post.publishedAt) {
        post.publishedAt = new Date();
      }
    }

    // Admin can toggle featured
    if (isAdmin && body.isFeatured !== undefined) {
      post.isFeatured = !!body.isFeatured;
    }

    // Owner can update content
    if (isOwner) {
      if (body.title !== undefined) post.title = body.title;
      if (body.content !== undefined) post.content = body.content;
      if (body.excerpt !== undefined) post.excerpt = body.excerpt;
      if (body.coverImage !== undefined) post.coverImage = body.coverImage;
      if (body.category !== undefined) post.category = body.category || undefined;
      if (body.tags !== undefined) post.tags = body.tags;
      if (body.seo) post.seo = body.seo;

      // Recompute reading time / word count when content changes
      if (body.content !== undefined) {
        const contentString = JSON.stringify(body.content);
        const words = contentString.split(/\s+/).filter(Boolean);
        post.wordCount = words.length;
        post.readingTime = Math.max(1, Math.ceil(words.length / 200));
      }

      // Owner can transition draft <-> pending (but not directly to approved/rejected)
      if (body.status === "pending" && (post.status === "draft" || post.status === "rejected")) {
        post.status = "pending";
        if (!post.publishedAt) post.publishedAt = new Date();
      }
      if (body.status === "draft" && (post.status === "pending" || post.status === "rejected")) {
        post.status = "draft";
      }
    }

    await post.save();

    return NextResponse.json({ post });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to update post";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    await dbConnect();

    const post = await Post.findById(id);

    if (!post) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    const isOwner = post.author.toString() === session.user.id;
    const isAdmin = session.user.role === "admin";

    if (!isOwner && !isAdmin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await post.deleteOne();

    return NextResponse.json({ message: "Post deleted" });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to delete post";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
