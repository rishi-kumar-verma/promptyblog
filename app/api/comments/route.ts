import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Comment from "@/models/Comment";
import User from "@/models/User";
import { auth } from "@/lib/auth";
import { commentSchema } from "@/lib/validations";

void User;

export async function GET(req: NextRequest) {
  try {
    await dbConnect();
    const { searchParams } = new URL(req.url);
    const postId = searchParams.get("postId");

    if (!postId) {
      return NextResponse.json({ error: "postId required" }, { status: 400 });
    }

    const comments = await Comment.find({ post: postId, parentComment: null })
      .populate("author", "name username avatar")
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({ comments });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to fetch comments";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const validatedData = commentSchema.parse(body);

    await dbConnect();

    const comment = await Comment.create({
      content: validatedData.content,
      post: validatedData.postId,
      parentComment: validatedData.parentComment || undefined,
      author: session.user.id,
    });

    const populated = await Comment.findById(
      (comment as unknown as { _id: string })._id
    ).populate("author", "name username avatar");

    return NextResponse.json({ comment: populated }, { status: 201 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to create comment";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
