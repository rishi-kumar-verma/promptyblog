/* eslint-disable @typescript-eslint/no-require-imports */
// Seed admin user. Usage: node scripts/seed-admin.js
// Make sure MONGODB_URI is set in .env.local

require("dotenv").config({ path: ".env.local" });
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error("❌ MONGODB_URI not set");
  process.exit(1);
}

const UserSchema = new mongoose.Schema(
  {
    name: String,
    email: { type: String, unique: true },
    password: String,
    username: { type: String, unique: true },
    avatar: String,
    bio: String,
    role: { type: String, enum: ["admin", "creator", "reader"] },
    status: { type: String, enum: ["active", "inactive", "banned"] },
    followers: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    following: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  },
  { timestamps: true }
);

const CategorySchema = new mongoose.Schema(
  {
    name: String,
    slug: { type: String, unique: true },
    description: String,
  },
  { timestamps: true }
);

async function seed() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log("✓ Connected to MongoDB");

    const User = mongoose.models.User || mongoose.model("User", UserSchema);
    const Category =
      mongoose.models.Category || mongoose.model("Category", CategorySchema);

    // Admin
    const adminEmail = "admin@prompty.com";
    let admin = await User.findOne({ email: adminEmail });
    if (!admin) {
      const hashed = await bcrypt.hash("admin123", 10);
      admin = await User.create({
        name: "Admin User",
        email: adminEmail,
        password: hashed,
        username: "admin",
        role: "admin",
        status: "active",
        bio: "Platform administrator",
      });
      console.log("✓ Created admin: admin@prompty.com / admin123");
    } else {
      console.log("ℹ Admin already exists");
    }

    // Sample creator
    const creatorEmail = "creator@prompty.com";
    let creator = await User.findOne({ email: creatorEmail });
    if (!creator) {
      const hashed = await bcrypt.hash("creator123", 10);
      creator = await User.create({
        name: "Sample Creator",
        email: creatorEmail,
        password: hashed,
        username: "creator",
        role: "creator",
        status: "active",
        bio: "I write about technology and life",
      });
      console.log("✓ Created creator: creator@prompty.com / creator123");
    }

    // Categories
    const categories = [
      { name: "Technology", description: "Tech news and tutorials" },
      { name: "Lifestyle", description: "Living well and balanced" },
      { name: "Business", description: "Entrepreneurship and growth" },
      { name: "Design", description: "Creative inspiration" },
      { name: "Health", description: "Wellness and fitness" },
    ];

    for (const c of categories) {
      const slug = c.name.toLowerCase().replace(/\s+/g, "-");
      const existing = await Category.findOne({ slug });
      if (!existing) {
        await Category.create({ ...c, slug });
        console.log(`✓ Created category: ${c.name}`);
      }
    }

    console.log("\n✅ Seeding complete!");
    console.log("\nLogin credentials:");
    console.log("  Admin:   admin@prompty.com / admin123");
    console.log("  Creator: creator@prompty.com / creator123");

    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error("❌ Seeding failed:", err);
    process.exit(1);
  }
}

seed();
