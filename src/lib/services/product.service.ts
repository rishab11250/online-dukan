import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { Product, type IProduct } from "@/models/Product";
import { Order } from "@/models/Order";
import { slugify } from "@/lib/format";
import type { PaginationMeta, ProductDTO } from "@/types/products";
import type { ProductInput } from "@/lib/validations/product.schema";
import { ServiceError } from "@/lib/services/errors";

export function serializeProduct(doc: IProduct | Record<string, unknown>): ProductDTO {
  const raw = doc as Record<string, unknown>;
  const images = Array.isArray(raw.images) ? (raw.images as string[]) : [];
  return {
    id: String(raw._id),
    legacyId: typeof raw.legacyId === "number" ? raw.legacyId : undefined,
    name: String(raw.name ?? ""),
    slug: String(raw.slug ?? ""),
    description: String(raw.description ?? ""),
    price: Number(raw.price ?? 0),
    stock: Number(raw.stock ?? 0),
    category: String(raw.category ?? ""),
    subCategory: String(raw.subCategory ?? ""),
    brand: String(raw.brand ?? ""),
    images,
    image: images[0] ?? "/images/logo.webp",
    variants: Array.isArray(raw.variants)
      ? (raw.variants as { name: string; value: string }[]).map((v) => ({
          name: String(v.name),
          value: String(v.value),
        }))
      : [],
    rating: Number(raw.rating ?? 0),
    numReviews: Number(raw.numReviews ?? 0),
    isFeatured: Boolean(raw.isFeatured),
    isActive: Boolean(raw.isActive ?? true),
    createdAt: raw.createdAt ? new Date(String(raw.createdAt)).toISOString() : undefined,
  };
}

export type ProductListFilters = {
  search?: string;
  category?: string;
  subCategory?: string;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: string;
  page?: number;
  limit?: number;
  featuredOnly?: boolean;
  includeInactive?: boolean;
};

export async function listProducts(
  filters: ProductListFilters = {}
): Promise<{ data: ProductDTO[]; pagination: PaginationMeta }> {
  await connectToDatabase();

  const page = Math.max(1, filters.page ?? 1);
  const limit = Math.min(100, Math.max(1, filters.limit ?? 12));

  const query: Record<string, unknown> = {};
  if (!filters.includeInactive) {
    query.isActive = true;
  }
  if (filters.featuredOnly) {
    query.isFeatured = true;
  }
  if (filters.category) {
    query.category = { $regex: new RegExp(`^${escapeRegex(filters.category)}$`, "i") };
  }
  if (filters.subCategory) {
    query.subCategory = { $regex: new RegExp(`^${escapeRegex(filters.subCategory)}$`, "i") };
  }
  if (filters.brand) {
    query.brand = { $regex: new RegExp(`^${escapeRegex(filters.brand)}$`, "i") };
  }
  if (typeof filters.minPrice === "number" || typeof filters.maxPrice === "number") {
    const priceQuery: Record<string, number> = {};
    if (typeof filters.minPrice === "number" && !Number.isNaN(filters.minPrice)) {
      priceQuery.$gte = filters.minPrice;
    }
    if (typeof filters.maxPrice === "number" && !Number.isNaN(filters.maxPrice)) {
      priceQuery.$lte = filters.maxPrice;
    }
    if (Object.keys(priceQuery).length > 0) {
      query.price = priceQuery;
    }
  }
  if (filters.search?.trim()) {
    const term = escapeRegex(filters.search.trim());
    query.$or = [
      { name: { $regex: term, $options: "i" } },
      { description: { $regex: term, $options: "i" } },
      { brand: { $regex: term, $options: "i" } },
      { category: { $regex: term, $options: "i" } },
    ];
  }

  let sortObj: Record<string, 1 | -1> = { createdAt: -1, _id: -1 };
  switch (filters.sort) {
    case "price-asc":
      sortObj = { price: 1, _id: 1 };
      break;
    case "price-desc":
      sortObj = { price: -1, _id: -1 };
      break;
    case "rating":
      sortObj = { rating: -1, numReviews: -1 };
      break;
    case "newest":
    default:
      sortObj = { createdAt: -1, _id: -1 };
      break;
  }

  const [docs, total] = await Promise.all([
    Product.find(query)
      .sort(sortObj)
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Product.countDocuments(query),
  ]);

  const totalPages = Math.ceil(total / limit);

  return {
    data: docs.map(serializeProduct),
    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1 && totalPages > 0,
    },
  };
}

export async function getProductByIdOrSlug(
  idOrSlug: string,
  options: { includeInactive?: boolean } = {}
): Promise<ProductDTO | null> {
  await connectToDatabase();
  const baseFilter = options.includeInactive ? {} : { isActive: true };

  let doc = null;
  if (mongoose.Types.ObjectId.isValid(idOrSlug)) {
    doc = await Product.findOne({ _id: idOrSlug, ...baseFilter }).lean();
  } else if (/^\d+$/.test(idOrSlug)) {
    doc = await Product.findOne({ legacyId: Number(idOrSlug), ...baseFilter }).lean();
  }

  if (!doc) {
    doc = await Product.findOne({ slug: idOrSlug, ...baseFilter }).lean();
  }

  return doc ? serializeProduct(doc) : null;
}

export async function getRelatedProducts(
  productId: string,
  category: string,
  limit = 4
): Promise<ProductDTO[]> {
  await connectToDatabase();
  const query: Record<string, unknown> = {
    isActive: true,
    category,
  };
  if (mongoose.Types.ObjectId.isValid(productId)) {
    query._id = { $ne: new mongoose.Types.ObjectId(productId) };
  }
  const docs = await Product.find(query).sort({ rating: -1 }).limit(limit).lean();
  return docs.map(serializeProduct);
}

export type CategorySummary = {
  name: string;
  count: number;
  subCategories: { name: string; count: number }[];
};

export async function getCategoryTree(): Promise<CategorySummary[]> {
  await connectToDatabase();
  const rows = await Product.aggregate<{
    _id: { category: string; subCategory: string };
    count: number;
  }>([
    { $match: { isActive: true } },
    {
      $group: {
        _id: { category: "$category", subCategory: "$subCategory" },
        count: { $sum: 1 },
      },
    },
    { $sort: { "_id.category": 1, "_id.subCategory": 1 } },
  ]);

  const map = new Map<string, CategorySummary>();
  for (const row of rows) {
    const cat = row._id.category;
    const sub = row._id.subCategory;
    if (!map.has(cat)) {
      map.set(cat, { name: cat, count: 0, subCategories: [] });
    }
    const entry = map.get(cat)!;
    entry.count += row.count;
    if (sub) {
      entry.subCategories.push({ name: sub, count: row.count });
    }
  }
  return [...map.values()].sort((a, b) => a.name.localeCompare(b.name));
}

export async function getBrands(limit = 40): Promise<string[]> {
  await connectToDatabase();
  const brands = await Product.distinct("brand", { isActive: true });
  return (brands as string[])
    .filter(Boolean)
    .sort((a, b) => a.localeCompare(b))
    .slice(0, limit);
}

export async function createProduct(input: ProductInput): Promise<ProductDTO> {
  await connectToDatabase();
  const baseSlug = slugify(input.name) || "product";
  const uniqueSlug = `${baseSlug}-${Date.now().toString(36)}`;

  const created = await Product.create({
    ...input,
    slug: uniqueSlug,
  });

  return serializeProduct(created.toObject());
}

export async function updateProduct(
  id: string,
  input: Partial<ProductInput>
): Promise<ProductDTO> {
  await connectToDatabase();
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ServiceError("Invalid product ID", 400);
  }

  const updated = await Product.findByIdAndUpdate(
    id,
    { $set: input },
    { new: true, runValidators: true }
  ).lean();

  if (!updated) {
    throw new ServiceError("Product not found", 404);
  }

  return serializeProduct(updated);
}

export async function deleteProduct(id: string): Promise<{ softDeleted: boolean }> {
  await connectToDatabase();
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ServiceError("Invalid product ID", 400);
  }

  const product = await Product.findById(id);
  if (!product) {
    throw new ServiceError("Product not found", 404);
  }

  const hasOrders = await Order.exists({ "items.product": product._id });
  if (hasOrders) {
    product.isActive = false;
    await product.save();
    return { softDeleted: true };
  }

  await Product.deleteOne({ _id: product._id });
  return { softDeleted: false };
}

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
