import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Post from "@/models/Post";
import User from "@/models/User";
import Category from "@/models/Category";
import Tag from "@/models/Tag";
import { auth } from "@/lib/auth";
import { postSchema } from "@/lib/validations";
import { generateSlug } from "@/lib/utils";

// Ensure models are registered
void User;
void Category;
void Tag;

export async function GET(req: NextRequest) {
  try {
    await dbConnect();

    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status") || "approved";
    const category = searchParams.get("category");
    const tag = searchParams.get("tag");
    const author = searchParams.get("author");
    const search = searchParams.get("search");
    const featured = searchParams.get("featured");
    const sort = searchParams.get("sort") || "newest";
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");

    const query: Record<string, unknown> = { status };

    if (category) query.category = category;
    if (tag) query.tags = tag;
    if (author) query.author = author;
    if (featured === "true") query.isFeatured = true;
    if (search) {
      query.$text = { $search: search };
    }

    let sortOption: Record<string, 1 | -1> = { publishedAt: -1, createdAt: -1 };
    if (sort === "popular") sortOption = { views: -1 };
    if (sort === "liked") sortOption = { likes: -1 };

    const skip = (page - 1) * limit;

    const [posts, total] = await Promise.all([
      Post.find(query)
        .populate("author", "name username avatar")
        .populate("category", "name slug")
        .populate("tags", "name slug")
        .sort(sortOption)
        .skip(skip)
        .limit(limit)
        .lean(),
      Post.countDocuments(query),
    ]);

    return NextResponse.json({
      posts,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to fetch posts";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (session.user.role !== "creator" && session.user.role !== "admin") {
      return NextResponse.json(
        { error: "Only creators can create posts" },
        { status: 403 }
      );
    }

    const body = await req.json();
    const validatedData = postSchema.parse(body);

    await dbConnect();

    // Generate unique slug
    let slug = generateSlug(validatedData.title);
    let counter = 1;
    while (await Post.findOne({ slug })) {
      slug = `${generateSlug(validatedData.title)}-${counter}`;
      counter++;
    }

    // Calculate reading time and word count from the plain text in the content
    const extractText = (node: unknown): string => {
      if (!node || typeof node !== "object") return "";
      const n = node as { text?: string; content?: unknown[] };
      let text = n.text || "";
      if (Array.isArray(n.content)) {
        for (const child of n.content) text += " " + extractText(child);
      }
      return text;
    };
    const plainText = extractText(validatedData.content).trim();
    const words = plainText.split(/\s+/).filter(Boolean);
    const wordCount = words.length;
    const readingTime = Math.max(1, Math.ceil(words.length / 200));

    const post = await Post.create({
      ...validatedData,
      slug,
      author: session.user.id,
      wordCount,
      readingTime,
      publishedAt: validatedData.status === "pending" ? new Date() : undefined,
    });

    return NextResponse.json({ post }, { status: 201 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to create post";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
