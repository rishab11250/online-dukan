import { z } from "zod";

export const productVariantSchema = z.object({
  name: z.string().trim().min(1, "Variant name is required"),
  value: z.string().trim().min(1, "Variant value is required"),
});

export const productSchema = z.object({
  name: z.string().trim().min(2, "Product name must be at least 2 characters").max(160),
  description: z.string().trim().min(10, "Description must be at least 10 characters").max(3000),
  price: z.coerce.number().positive("Price must be greater than 0"),
  stock: z.coerce.number().int("Stock must be a whole number").min(0, "Stock cannot be negative"),
  category: z.string().trim().min(2, "Category is required").max(80),
  subCategory: z.string().trim().min(2, "Subcategory is required").max(80),
  brand: z.string().trim().min(1, "Brand is required").max(80),
  images: z
    .array(z.string().trim().url("Each image must be a valid URL"))
    .min(1, "At least one image URL is required"),
  variants: z.array(productVariantSchema).default([]),
  isFeatured: z.boolean().default(false),
  isActive: z.boolean().default(true),
});

export const productPatchSchema = productSchema.partial();

export type ProductFormInput = z.input<typeof productSchema>;
export type ProductInput = z.output<typeof productSchema>;
