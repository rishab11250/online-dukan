"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { updateOrderStatusAction } from "@/actions/order.actions";
import type { OrderStatus } from "@/models/Order";
import type { TransitionRule } from "@/lib/order-status";

export default function OrderUserActions({
  orderId,
  allowedTransitions,
}: {
  orderId: string;
  allowedTransitions: TransitionRule[];
}) {
  const router = useRouter();
  const [selectedRule, setSelectedRule] = useState<TransitionRule | null>(null);
  const [reason, setReason] = useState("");
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  if (allowedTransitions.length === 0) return null;

  function submitTransition(targetStatus: OrderStatus) {
    setMessage(null);
    startTransition(async () => {
      const res = await updateOrderStatusAction(orderId, targetStatus, reason);
      if (res.success) {
        setSelectedRule(null);
        setReason("");
        router.refresh();
      } else {
        setMessage({ ok: false, text: res.message });
      }
    });
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
      <h2 className="text-base font-bold text-slate-900">Order Actions</h2>

      {message && (
        <div
          role="alert"
          className={`rounded-xl px-3.5 py-2.5 text-sm font-medium ${
            message.ok
              ? "bg-emerald-50 text-emerald-800"
              : "bg-rose-50 text-rose-800"
          }`}
        >
          {message.text}
        </div>
      )}

      {!selectedRule ? (
        <div className="flex flex-wrap gap-3">
          {allowedTransitions.map((rule) => (
            <button
              key={rule.to}
              type="button"
              onClick={() => setSelectedRule(rule)}
              className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
                rule.variant === "danger"
                  ? "bg-rose-600 text-white hover:bg-rose-700"
                  : "bg-amber-500 text-slate-950 hover:bg-amber-400"
              }`}
            >
              {rule.label}
            </button>
          ))}
        </div>
      ) : (
        <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
          <p className="text-sm font-semibold text-slate-900">
            Confirm: {selectedRule.label}
          </p>
          <div>
            <label htmlFor="action-reason" className="block text-xs font-medium text-slate-700">
              Reason (required)
            </label>
            <textarea
              id="action-reason"
              rows={2}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Tell us why..."
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-amber-500"
            />
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={isPending}
              onClick={() => submitTransition(selectedRule.to)}
              className="rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
            >
              {isPending ? "Processing..." : `Confirm ${selectedRule.label}`}
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedRule(null);
                setReason("");
              }}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700"
            >
              Back
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
