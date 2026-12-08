import fs from "node:fs";
import path from "node:path";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { Product } from "../src/models/Product.ts";
import { User } from "../src/models/User.ts";

// Load .env.local when running via CLI
const envPath = path.resolve(process.cwd(), ".env.local");
if (fs.existsSync(envPath) && typeof process.loadEnvFile === "function") {
  process.loadEnvFile(envPath);
}

type RawProduct = {
  id: number;
  name: string;
  slug: string;
  description: string;
  price: number | boolean;
  stock: number;
  category: string;
  subcategory: string;
  brand: string;
  image: string;
  rating: number;
  reviewCount: number;
  isFeatured: boolean;
  isActive: boolean;
};

function computePrice(raw: RawProduct): number {
  if (typeof raw.price === "number" && raw.price > 0) {
    return raw.price;
  }
  return 249 + ((raw.id * 173) % 4750);
}

function buildVariants(category: string): { name: string; value: string }[] {
  const cat = category.toLowerCase();
  if (cat === "clothing") {
    return [
      { name: "Size", value: "S" },
      { name: "Size", value: "M" },
      { name: "Size", value: "L" },
      { name: "Size", value: "XL" },
    ];
  }
  if (cat === "footwear") {
    return [
      { name: "Size", value: "UK 7" },
      { name: "Size", value: "UK 8" },
      { name: "Size", value: "UK 9" },
      { name: "Size", value: "UK 10" },
    ];
  }
  if (cat === "electronics" || cat === "audio" || cat === "wearable tech") {
    return [
      { name: "Color", value: "Midnight Black" },
      { name: "Color", value: "Silver" },
    ];
  }
  return [{ name: "Edition", value: "Standard" }];
}

async function seed() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI is not set in .env.local");
  }

  await mongoose.connect(uri);
  console.log("Connected to MongoDB");

  const productsPath = path.resolve(process.cwd(), "backend/products.json");
  const rawProducts = JSON.parse(fs.readFileSync(productsPath, "utf-8")) as RawProduct[];

  const existingCount = await Product.countDocuments();
  if (existingCount === 0) {
    console.log(`Seeding ${rawProducts.length} products...`);
    const docs = rawProducts.map((item) => ({
      legacyId: item.id,
      name: item.name,
      slug: `${item.slug}-${item.id}`,
      description: item.description,
      price: computePrice(item),
      stock: item.stock ?? 10,
      category: item.category,
      subCategory: item.subcategory || "general",
      brand: item.brand || "Online Dukan",
      images: [item.image],
      variants: buildVariants(item.category),
      rating: item.rating ?? 0,
      numReviews: item.reviewCount ?? 0,
      isFeatured: Boolean(item.isFeatured),
      isActive: item.isActive ?? true,
    }));

    const batchSize = 500;
    for (let i = 0; i < docs.length; i += batchSize) {
      await Product.insertMany(docs.slice(i, i + batchSize), { ordered: false });
    }
    console.log(`Seeded ${docs.length} products.`);
  } else {
    console.log(`Products collection already has ${existingCount} items; skipping product insert.`);
  }

  // Ensure Admin & Demo Customer exist
  const adminEmail = "admin@onlinedukan.com";
  const existingAdmin = await User.findOne({ email: adminEmail });
  if (!existingAdmin) {
    const adminPassword = await bcrypt.hash("Admin@123", 10);
    await User.create({
      name: "Store Admin",
      email: adminEmail,
      password: adminPassword,
      role: "ADMIN",
    });
    console.log("Created admin user: admin@onlinedukan.com / Admin@123");
  } else {
    console.log("Admin user already exists.");
  }

  const customerEmail = "customer@onlinedukan.com";
  const existingCustomer = await User.findOne({ email: customerEmail });
  if (!existingCustomer) {
    const customerPassword = await bcrypt.hash("Customer@123", 10);
    await User.create({
      name: "Demo Customer",
      email: customerEmail,
      password: customerPassword,
      role: "USER",
    });
    console.log("Created customer user: customer@onlinedukan.com / Customer@123");
  } else {
    console.log("Customer user already exists.");
  }

  await mongoose.disconnect();
  console.log("Seed completed.");
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
