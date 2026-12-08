"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { checkoutSchema, type CheckoutInput } from "@/lib/validations/checkout.schema";
import { placeOrderAction } from "@/actions/order.actions";
import { calculateShippingFee, formatCurrency } from "@/lib/format";
import type { CartItemDTO } from "@/types/products";

export default function CheckoutForm({
  items,
  defaultName,
}: {
  items: CartItemDTO[];
  defaultName: string;
}) {
  const [serverError, setServerError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CheckoutInput>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      fullName: defaultName,
      phone: "",
      addressLine: "",
      city: "",
      state: "",
      pincode: "",
    },
  });

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shippingFee = calculateShippingFee(subtotal);
  const total = subtotal + shippingFee;

  function onSubmit(values: CheckoutInput) {
    setServerError(null);
    startTransition(async () => {
      const res = await placeOrderAction(values);
      if (res && !res.success) {
        setServerError(res.message);
      }
    });
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5"
      >
        <div>
          <h2 className="text-lg font-bold text-slate-900">Shipping Address</h2>
          <p className="text-xs text-slate-500">
            Payment Method: <span className="font-semibold text-slate-700">Cash on Delivery (COD)</span>
          </p>
        </div>

        {serverError && (
          <div
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800"
          >
            {serverError}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="fullName" className="block text-sm font-medium text-slate-700">
              Full Name
            </label>
            <input
              id="fullName"
              type="text"
              {...register("fullName")}
              aria-describedby="fullName-error"
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-amber-500"
            />
            {errors.fullName && (
              <p id="fullName-error" role="alert" className="mt-1 text-xs text-rose-600">
                {errors.fullName.message}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="phone" className="block text-sm font-medium text-slate-700">
              Phone (10 digits)
            </label>
            <input
              id="phone"
              type="tel"
              {...register("phone")}
              aria-describedby="phone-error"
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-amber-500"
            />
            {errors.phone && (
              <p id="phone-error" role="alert" className="mt-1 text-xs text-rose-600">
                {errors.phone.message}
              </p>
            )}
          </div>
        </div>

        <div>
          <label htmlFor="addressLine" className="block text-sm font-medium text-slate-700">
            Address Line
          </label>
          <input
            id="addressLine"
            type="text"
            {...register("addressLine")}
            aria-describedby="addressLine-error"
            className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-amber-500"
          />
          {errors.addressLine && (
            <p id="addressLine-error" role="alert" className="mt-1 text-xs text-rose-600">
              {errors.addressLine.message}
            </p>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="city" className="block text-sm font-medium text-slate-700">
              City
            </label>
            <input
              id="city"
              type="text"
              {...register("city")}
              aria-describedby="city-error"
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-amber-500"
            />
            {errors.city && (
              <p id="city-error" role="alert" className="mt-1 text-xs text-rose-600">
                {errors.city.message}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="state" className="block text-sm font-medium text-slate-700">
              State
            </label>
            <input
              id="state"
              type="text"
              {...register("state")}
              aria-describedby="state-error"
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-amber-500"
            />
            {errors.state && (
              <p id="state-error" role="alert" className="mt-1 text-xs text-rose-600">
                {errors.state.message}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="pincode" className="block text-sm font-medium text-slate-700">
              Pincode
            </label>
            <input
              id="pincode"
              type="text"
              {...register("pincode")}
              aria-describedby="pincode-error"
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-amber-500"
            />
            {errors.pincode && (
              <p id="pincode-error" role="alert" className="mt-1 text-xs text-rose-600">
                {errors.pincode.message}
              </p>
            )}
          </div>
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="w-full rounded-xl bg-slate-900 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60"
        >
          {isPending ? "Placing Order..." : `Place Order (COD • ${formatCurrency(total)})`}
        </button>
      </form>

      <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
        <h2 className="text-base font-bold text-slate-900">Order Summary ({items.length})</h2>
        <ul className="divide-y divide-slate-100 text-sm">
          {items.map((item) => (
            <li
              key={`${item.productId}-${item.variant}`}
              className="flex items-center justify-between gap-3 py-2.5"
            >
              <div className="min-w-0">
                <p className="truncate font-medium text-slate-900">{item.name}</p>
                <p className="text-xs text-slate-500">
                  {item.variant} × {item.quantity}
                </p>
              </div>
              <span className="font-semibold text-slate-900">
                {formatCurrency(item.price * item.quantity)}
              </span>
            </li>
          ))}
        </ul>

        <div className="space-y-1.5 border-t border-slate-200 pt-3 text-sm">
          <div className="flex justify-between text-slate-600">
            <span>Subtotal</span>
            <span>{formatCurrency(subtotal)}</span>
          </div>
          <div className="flex justify-between text-slate-600">
            <span>Shipping</span>
            <span>{shippingFee === 0 ? "FREE" : formatCurrency(shippingFee)}</span>
          </div>
          <div className="flex justify-between pt-1 text-base font-bold text-slate-900">
            <span>Total</span>
            <span>{formatCurrency(total)}</span>
          </div>
        </div>
      </aside>
    </div>
  );
}
