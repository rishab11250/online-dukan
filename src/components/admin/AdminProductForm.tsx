"use client";

import { useState, useTransition } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Trash2 } from "lucide-react";
import {
  productSchema,
  type ProductFormInput,
  type ProductInput,
} from "@/lib/validations/product.schema";
import {
  createProductAction,
  updateProductAction,
} from "@/actions/product.actions";
import type { ProductDTO } from "@/types/products";

type Props = {
  mode: "create" | "edit";
  product?: ProductDTO;
};

export default function AdminProductForm({ mode, product }: Props) {
  const [serverError, setServerError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<ProductFormInput, unknown, ProductInput>({
    resolver: zodResolver(productSchema),
    defaultValues: product
      ? {
          name: product.name,
          description: product.description,
          price: product.price,
          stock: product.stock,
          category: product.category,
          subCategory: product.subCategory,
          brand: product.brand,
          images: product.images.length > 0 ? product.images : [""],
          variants:
            product.variants.length > 0
              ? product.variants
              : [{ name: "Edition", value: "Standard" }],
          isFeatured: product.isFeatured,
          isActive: product.isActive,
        }
      : {
          name: "",
          description: "",
          price: 499,
          stock: 20,
          category: "",
          subCategory: "",
          brand: "",
          images: [""],
          variants: [{ name: "Edition", value: "Standard" }],
          isFeatured: false,
          isActive: true,
        },
  });

  const {
    fields: variantFields,
    append: appendVariant,
    remove: removeVariant,
  } = useFieldArray({ control, name: "variants" });

  const [imagesText, setImagesText] = useState(
    product?.images.join("\n") ?? ""
  );

  function onSubmit(values: ProductInput) {
    setServerError(null);
    startTransition(async () => {
      const action =
        mode === "edit" && product
          ? updateProductAction.bind(null, product.id)
          : createProductAction;
      const res = await action(values);
      if (res && !res.success) {
        setServerError(res.message);
      }
    });
  }

  return (
    <form
      onSubmit={handleSubmit((values) => {
        const parsedImages = imagesText
          .split(/\r?\n/)
          .map((s) => s.trim())
          .filter(Boolean);
        onSubmit({ ...values, images: parsedImages });
      })}
      className="max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 space-y-5"
    >
      {serverError && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800"
        >
          {serverError}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="name" className="block text-sm font-medium text-slate-700">
            Product Name
          </label>
          <input
            id="name"
            type="text"
            {...register("name")}
            aria-describedby="name-error"
            className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-amber-500"
          />
          {errors.name && (
            <p id="name-error" role="alert" className="mt-1 text-xs text-rose-600">
              {errors.name.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="price" className="block text-sm font-medium text-slate-700">
            Price (₹)
          </label>
          <input
            id="price"
            type="number"
            step="1"
            {...register("price")}
            aria-describedby="price-error"
            className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-amber-500"
          />
          {errors.price && (
            <p id="price-error" role="alert" className="mt-1 text-xs text-rose-600">
              {errors.price.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="stock" className="block text-sm font-medium text-slate-700">
            Stock
          </label>
          <input
            id="stock"
            type="number"
            step="1"
            {...register("stock")}
            aria-describedby="stock-error"
            className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-amber-500"
          />
          {errors.stock && (
            <p id="stock-error" role="alert" className="mt-1 text-xs text-rose-600">
              {errors.stock.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="category" className="block text-sm font-medium text-slate-700">
            Category
          </label>
          <input
            id="category"
            type="text"
            {...register("category")}
            aria-describedby="category-error"
            className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-amber-500"
          />
          {errors.category && (
            <p id="category-error" role="alert" className="mt-1 text-xs text-rose-600">
              {errors.category.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="subCategory" className="block text-sm font-medium text-slate-700">
            Subcategory
          </label>
          <input
            id="subCategory"
            type="text"
            {...register("subCategory")}
            aria-describedby="subCategory-error"
            className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-amber-500"
          />
          {errors.subCategory && (
            <p id="subCategory-error" role="alert" className="mt-1 text-xs text-rose-600">
              {errors.subCategory.message}
            </p>
          )}
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="brand" className="block text-sm font-medium text-slate-700">
            Brand
          </label>
          <input
            id="brand"
            type="text"
            {...register("brand")}
            aria-describedby="brand-error"
            className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-amber-500"
          />
          {errors.brand && (
            <p id="brand-error" role="alert" className="mt-1 text-xs text-rose-600">
              {errors.brand.message}
            </p>
          )}
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="description" className="block text-sm font-medium text-slate-700">
            Description
          </label>
          <textarea
            id="description"
            rows={4}
            {...register("description")}
            aria-describedby="description-error"
            className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-amber-500"
          />
          {errors.description && (
            <p id="description-error" role="alert" className="mt-1 text-xs text-rose-600">
              {errors.description.message}
            </p>
          )}
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="imagesText" className="block text-sm font-medium text-slate-700">
            Image URLs (one per line)
          </label>
          <textarea
            id="imagesText"
            rows={3}
            value={imagesText}
            onChange={(e) => setImagesText(e.target.value)}
            placeholder="https://images.unsplash.com/..."
            className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 font-mono text-xs outline-none focus:border-amber-500"
          />
          {errors.images && (
            <p role="alert" className="mt-1 text-xs text-rose-600">
              {errors.images.message}
            </p>
          )}
        </div>
      </div>

      {/* Variants */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-slate-700">Variants</span>
          <button
            type="button"
            onClick={() => appendVariant({ name: "Size", value: "" })}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Variant
          </button>
        </div>

        <div className="space-y-2">
          {variantFields.map((field, idx) => (
            <div key={field.id} className="flex items-center gap-2">
              <input
                type="text"
                placeholder="Name (e.g. Size)"
                {...register(`variants.${idx}.name`)}
                className="w-1/3 rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
              />
              <input
                type="text"
                placeholder="Value (e.g. M)"
                {...register(`variants.${idx}.value`)}
                className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
              />
              <button
                type="button"
                onClick={() => removeVariant(idx)}
                aria-label="Remove variant"
                className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap gap-6 pt-2 text-sm">
        <label className="inline-flex items-center gap-2 font-medium text-slate-700">
          <input type="checkbox" {...register("isFeatured")} className="h-4 w-4 rounded" />
          Featured product
        </label>
        <label className="inline-flex items-center gap-2 font-medium text-slate-700">
          <input type="checkbox" {...register("isActive")} className="h-4 w-4 rounded" />
          Active (visible in storefront)
        </label>
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="rounded-xl bg-slate-900 px-6 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
      >
        {isPending
          ? "Saving..."
          : mode === "edit"
            ? "Update Product"
            : "Create Product"}
      </button>
    </form>
  );
}
