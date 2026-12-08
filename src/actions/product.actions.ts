"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth-helpers";
import { productSchema, type ProductFormInput } from "@/lib/validations/product.schema";
import {
  createProduct,
  deleteProduct,
  updateProduct,
} from "@/lib/services/product.service";
import { ServiceError } from "@/lib/services/errors";
import type { ActionResult } from "@/types/products";

export async function createProductAction(
  input: ProductFormInput
): Promise<ActionResult<{ id: string }>> {
  const user = await getSessionUser();
  if (!user) return { success: false, message: "Authentication required." };
  if (user.role !== "ADMIN") return { success: false, message: "Admin access required." };

  const parsed = productSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      message: "Please fix the product form errors.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  let createdId = "";
  try {
    const product = await createProduct(parsed.data);
    createdId = product.id;
    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath("/categories");
    revalidatePath("/admin");
    revalidatePath("/admin/products");
  } catch (error) {
    return {
      success: false,
      message: error instanceof ServiceError ? error.message : "Failed to create product.",
    };
  }

  redirect(`/admin/products?created=${encodeURIComponent(createdId)}`);
}

export async function updateProductAction(
  productId: string,
  input: ProductFormInput
): Promise<ActionResult> {
  const user = await getSessionUser();
  if (!user) return { success: false, message: "Authentication required." };
  if (user.role !== "ADMIN") return { success: false, message: "Admin access required." };

  const parsed = productSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      message: "Please fix the product form errors.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    await updateProduct(productId, parsed.data);
    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath(`/products/${productId}`);
    revalidatePath("/categories");
    revalidatePath("/admin");
    revalidatePath("/admin/products");
  } catch (error) {
    return {
      success: false,
      message: error instanceof ServiceError ? error.message : "Failed to update product.",
    };
  }

  redirect("/admin/products?updated=1");
}

export async function deleteProductAction(productId: string): Promise<ActionResult> {
  const user = await getSessionUser();
  if (!user) return { success: false, message: "Authentication required." };
  if (user.role !== "ADMIN") return { success: false, message: "Admin access required." };

  try {
    const res = await deleteProduct(productId);
    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath(`/products/${productId}`);
    revalidatePath("/admin");
    revalidatePath("/admin/products");

    return {
      success: true,
      message: res.softDeleted
        ? "Product archived (it is linked to existing orders)."
        : "Product deleted.",
    };
  } catch (error) {
    return {
      success: false,
      message: error instanceof ServiceError ? error.message : "Failed to delete product.",
    };
  }
}
