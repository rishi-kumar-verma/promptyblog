import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Post from "@/models/Post";
import { auth } from "@/lib/auth";
import mongoose from "mongoose";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function POST(req: NextRequest, { params }: RouteParams) {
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

    const userId = new mongoose.Types.ObjectId(session.user.id);
    const hasLiked = post.likes.some((like) => like.toString() === session.user.id);

    if (hasLiked) {
      post.likes = post.likes.filter(
        (like) => like.toString() !== session.user.id
      );
    } else {
      post.likes.push(userId);
    }

    await post.save();

    return NextResponse.json({
      liked: !hasLiked,
      likesCount: post.likes.length,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to like post";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
