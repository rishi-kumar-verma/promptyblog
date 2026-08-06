/* eslint-disable @typescript-eslint/no-require-imports */
// Seed sample blog posts. Usage: npm run seed:posts
// Requires seed-admin to have been run first (creator + categories).

require("dotenv").config({ path: ".env.local" });
const mongoose = require("mongoose");

const MONGODB_URI = process.env.MONGODB_URI;
if (!MONGODB_URI) {
  console.error("❌ MONGODB_URI not set");
  process.exit(1);
}

// ---- Minimal schemas (mirror only what we need) ----
const UserSchema = new mongoose.Schema({}, { strict: false, timestamps: true });
const CategorySchema = new mongoose.Schema({}, { strict: false, timestamps: true });
const TagSchema = new mongoose.Schema(
  { name: String, slug: { type: String, unique: true } },
  { timestamps: true }
);
const PostSchema = new mongoose.Schema(
  {
    title: String,
    slug: { type: String, unique: true },
    content: Object,
    excerpt: String,
    coverImage: String,
    author: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    category: { type: mongoose.Schema.Types.ObjectId, ref: "Category" },
    tags: [{ type: mongoose.Schema.Types.ObjectId, ref: "Tag" }],
    status: { type: String, enum: ["draft", "pending", "approved", "rejected", "archived"] },
    rejectionReason: String,
    isFeatured: Boolean,
    seo: { metaTitle: String, metaDescription: String, ogImage: String },
    readingTime: Number,
    wordCount: Number,
    views: Number,
    likes: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    publishedAt: Date,
  },
  { timestamps: true }
);

// ---- Helpers ----
const slugify = (s) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

const doc = (blocks) => ({ type: "doc", content: blocks });
const p = (text) => ({ type: "paragraph", content: [{ type: "text", text }] });
const h = (level, text) => ({
  type: "heading",
  attrs: { level },
  content: [{ type: "text", text }],
});
const quote = (text) => ({
  type: "blockquote",
  content: [p(text)],
});
const ul = (items) => ({
  type: "bulletList",
  content: items.map((t) => ({ type: "listItem", content: [p(t)] })),
});
const ol = (items) => ({
  type: "orderedList",
  content: items.map((t) => ({ type: "listItem", content: [p(t)] })),
});
const code = (lang, text) => ({
  type: "codeBlock",
  attrs: { language: lang },
  content: [{ type: "text", text }],
});

// Free stock images from Unsplash (source URLs, no auth needed)
const cover = (id, w = 1600, h = 900) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&h=${h}&q=80`;

// ---- Sample posts ----
const samplePosts = [
  {
    title: "Getting Started with Next.js 16 and the App Router",
    excerpt:
      "A friendly, hands-on introduction to building modern web apps with Next.js 16, server components, and the App Router.",
    coverImage: cover("photo-1517180102446-f3ece451e9d8"),
    categoryName: "Technology",
    tagNames: ["nextjs", "react", "web-development", "tutorial"],
    status: "approved",
    isFeatured: true,
    views: 1284,
    content: doc([
      h(2, "Why Next.js 16?"),
      p(
        "Next.js 16 brings first-class server components, the stable App Router, and a dramatically faster dev experience with Turbopack. If you've been on the fence, this is a great moment to jump in."
      ),
      h(3, "What we'll cover"),
      ul([
        "Project setup with the App Router",
        "Server vs. client components",
        "Data fetching patterns",
        "Deploying to Vercel",
      ]),
      h(2, "Creating your first project"),
      p("Spin up a new project in seconds with:"),
      code("bash", "npx create-next-app@latest my-app --typescript --tailwind --app"),
      p(
        "The generator will set up TypeScript, Tailwind CSS, ESLint, and the App Router for you."
      ),
      h(2, "Server components by default"),
      p(
        "In the App Router, every component is a server component unless you opt in with the 'use client' directive. This gives you smaller bundles and better performance out of the box."
      ),
      quote(
        "Ship less JavaScript. Do more on the server. That's the mental model."
      ),
      h(2, "Wrapping up"),
      p(
        "Next.js 16 is a joy to work with. Start small, learn the primitives, and you'll be shipping production apps in no time."
      ),
    ]),
  },
  {
    title: "Designing for Focus: Minimalism in Modern UI",
    excerpt:
      "Great design guides attention. Learn the principles behind minimal interfaces that feel calm, intentional, and fast.",
    coverImage: cover("photo-1558655146-9f40138edfeb"),
    categoryName: "Design",
    tagNames: ["design", "ui", "minimalism"],
    status: "approved",
    isFeatured: true,
    views: 872,
    content: doc([
      p(
        "Minimalism isn't about removing things — it's about removing everything that doesn't serve the user."
      ),
      h(2, "Three principles"),
      ol([
        "One primary action per screen",
        "Use whitespace as a design element",
        "Typography does most of the heavy lifting",
      ]),
      h(2, "A small exercise"),
      p(
        "Take any screen you're working on and try to cut its elements in half. Notice how the important things stand out."
      ),
      quote("Perfection is achieved not when there is nothing more to add, but when there is nothing left to take away. — Antoine de Saint-Exupéry"),
    ]),
  },
  {
    title: "10 Habits That Will Change Your Morning Routine",
    excerpt:
      "Small, consistent habits compound. Here are ten tiny changes that made mornings something I actually look forward to.",
    coverImage: cover("photo-1506126613408-eca07ce68773"),
    categoryName: "Lifestyle",
    tagNames: ["habits", "productivity", "wellness"],
    status: "approved",
    isFeatured: false,
    views: 2143,
    content: doc([
      p("Mornings set the tone for the day. Here's what has worked for me."),
      ol([
        "Wake up at the same time — even on weekends",
        "Drink a full glass of water before coffee",
        "Get outside for 5 minutes of sunlight",
        "Move your body for 10 minutes",
        "Write one sentence about the day ahead",
        "Skip the phone for the first hour",
        "Eat a protein-rich breakfast",
        "Plan the top three things to accomplish",
        "Do the hardest task first",
        "Celebrate a small win",
      ]),
      h(2, "The rule of one"),
      p(
        "Don't try all ten at once. Pick one, stick with it for two weeks, then add another. Compounding does the rest."
      ),
    ]),
  },
  {
    title: "Bootstrapping a SaaS: Lessons from the First 90 Days",
    excerpt:
      "Money, marketing, and mistakes — a candid look at what actually happened when I launched my first product.",
    coverImage: cover("photo-1553877522-43269d4ea984"),
    categoryName: "Business",
    tagNames: ["startup", "saas", "entrepreneurship"],
    status: "approved",
    isFeatured: false,
    views: 517,
    content: doc([
      h(2, "Day 1: The launch"),
      p(
        "I put the pricing page up before the product was ready. Terrifying — and the best decision I made."
      ),
      h(2, "Day 30: The first customer"),
      p(
        "It took 87 cold emails to land customer #1. She's still with me today."
      ),
      h(2, "Day 90: Ramen profitable"),
      p("Revenue at 90 days: $2,400/mo. Not life-changing. But enough to keep going."),
      quote("The best time to start was ten years ago. The second best time is today."),
    ]),
  },
  {
    title: "Simple Habits for Better Sleep",
    excerpt:
      "Sleep is the foundation for everything. A few simple changes that made the biggest difference for me.",
    coverImage: cover("photo-1541781774459-bb2af2f05b55"),
    categoryName: "Health",
    tagNames: ["sleep", "wellness", "health"],
    status: "approved",
    isFeatured: false,
    views: 984,
    content: doc([
      p("Sleep is a superpower we take for granted. Here's how to protect it."),
      ul([
        "Same bedtime every night, weekends included",
        "No screens 30 minutes before bed",
        "Bedroom cooler than the rest of the house",
        "Blackout curtains — light is the enemy of sleep",
        "Coffee cutoff by 2pm",
      ]),
      h(2, "One thing I wish I did sooner"),
      p("Get morning sunlight. Ten minutes outside within an hour of waking resets your circadian rhythm better than any supplement."),
    ]),
  },
  {
    title: "Understanding TypeScript Generics in 5 Minutes",
    excerpt: "Generics can look intimidating. They're not — once you see the pattern.",
    coverImage: cover("photo-1516116216624-53e697fedbea"),
    categoryName: "Technology",
    tagNames: ["typescript", "tutorial", "javascript"],
    status: "pending",
    views: 0,
    content: doc([
      p("Generics let you write reusable code that works with any type — without giving up type safety."),
      h(2, "The simplest example"),
      code(
        "ts",
        `function identity<T>(value: T): T {\n  return value;\n}\n\nidentity<string>("hello"); // string\nidentity<number>(42);       // number`
      ),
      p("The T is a type parameter — a placeholder for whatever type the caller passes in."),
      h(2, "Where it clicks"),
      p("Generics shine when the return type depends on the input. Utility functions, data structures, and API clients are all natural fits."),
    ]),
  },
  {
    title: "How to Give Great Feedback (Without the Awkwardness)",
    excerpt: "Feedback isn't a personality trait — it's a skill. Here's a simple framework that works.",
    coverImage: cover("photo-1521737604893-d14cc237f11d"),
    categoryName: "Business",
    tagNames: ["leadership", "communication", "management"],
    status: "pending",
    views: 0,
    content: doc([
      p("Most feedback lands badly because it's vague, late, or personal. Here's the framework I use."),
      h(2, "SBI: Situation, Behavior, Impact"),
      ol([
        "Situation — When and where it happened",
        "Behavior — What you observed (facts, not interpretation)",
        "Impact — The effect on you, the team, or the work",
      ]),
      h(2, "Example"),
      quote(
        "In yesterday's standup (situation), you interrupted Priya twice (behavior). It made it harder for the team to hear her update (impact)."
      ),
      p("Notice: no accusations, no 'always' or 'never', no personality attacks. Just observable facts and their impact."),
    ]),
  },
  {
    title: "My Draft: Ideas for a Personal Site Redesign",
    excerpt: "Just thinking out loud about what I'd change if I rebuilt my personal site today.",
    coverImage: cover("photo-1467232004584-a241de8bcf5d"),
    categoryName: "Design",
    tagNames: ["design", "personal", "portfolio"],
    status: "draft",
    views: 0,
    content: doc([
      p("This is a rough braindump. Nothing is final."),
      ul([
        "Bigger typography",
        "One long scrolling page instead of separate sections",
        "Real projects, no filler",
        "Dark mode by default",
      ]),
      p("Will come back to this later."),
    ]),
  },
];

// Rough plain-text extractor for word count
function extractText(node) {
  if (!node || typeof node !== "object") return "";
  let t = node.text || "";
  if (Array.isArray(node.content)) {
    for (const c of node.content) t += " " + extractText(c);
  }
  return t;
}

async function seed() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log("✓ Connected to MongoDB");

    const User = mongoose.models.User || mongoose.model("User", UserSchema);
    const Category = mongoose.models.Category || mongoose.model("Category", CategorySchema);
    const Tag = mongoose.models.Tag || mongoose.model("Tag", TagSchema);
    const Post = mongoose.models.Post || mongoose.model("Post", PostSchema);

    const creator = await User.findOne({ email: "creator@prompty.com" });
    if (!creator) {
      console.error("❌ Creator user not found. Run `npm run seed` first.");
      process.exit(1);
    }

    let created = 0;
    let skipped = 0;

    for (const item of samplePosts) {
      const slug = slugify(item.title);
      const existing = await Post.findOne({ slug });
      if (existing) {
        skipped++;
        console.log(`ℹ Skipped (exists): ${item.title}`);
        continue;
      }

      // Resolve category
      let categoryId;
      if (item.categoryName) {
        const cat = await Category.findOne({ slug: slugify(item.categoryName) });
        if (cat) categoryId = cat._id;
      }

      // Resolve/create tags
      const tagIds = [];
      for (const name of item.tagNames || []) {
        const tagSlug = slugify(name);
        let tag = await Tag.findOne({ slug: tagSlug });
        if (!tag) tag = await Tag.create({ name, slug: tagSlug });
        tagIds.push(tag._id);
      }

      const words = extractText(item.content).trim().split(/\s+/).filter(Boolean);
      const wordCount = words.length;
      const readingTime = Math.max(1, Math.ceil(wordCount / 200));

      await Post.create({
        title: item.title,
        slug,
        content: item.content,
        excerpt: item.excerpt,
        coverImage: item.coverImage,
        author: creator._id,
        category: categoryId,
        tags: tagIds,
        status: item.status,
        isFeatured: !!item.isFeatured,
        views: item.views || 0,
        likes: [],
        wordCount,
        readingTime,
        publishedAt:
          item.status === "approved" || item.status === "pending"
            ? new Date()
            : undefined,
      });

      created++;
      console.log(`✓ Created (${item.status}): ${item.title}`);
    }

    console.log(`\n✅ Done. Created: ${created}, Skipped: ${skipped}`);
    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error("❌ Seeding failed:", err);
    process.exit(1);
  }
}

seed();
