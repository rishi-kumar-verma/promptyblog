import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Tag from "@/models/Tag";
import { auth } from "@/lib/auth";
import { generateSlug } from "@/lib/utils";

export async function GET() {
  try {
    await dbConnect();
    const tags = await Tag.find().sort({ name: 1 }).lean();
    return NextResponse.json({ tags });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to fetch tags";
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
    await dbConnect();

    const slug = generateSlug(body.name);
    const existing = await Tag.findOne({ slug });
    if (existing) {
      return NextResponse.json({ tag: existing });
    }

    const tag = await Tag.create({ name: body.name, slug });
    return NextResponse.json({ tag }, { status: 201 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to create tag";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
