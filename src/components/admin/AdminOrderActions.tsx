"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { updateOrderStatusAction } from "@/actions/order.actions";
import type { TransitionRule } from "@/lib/order-status";

export default function AdminOrderActions({
  orderId,
  allowedTransitions,
}: {
  orderId: string;
  allowedTransitions: TransitionRule[];
}) {
  const router = useRouter();
  const [confirmRule, setConfirmRule] = useState<TransitionRule | null>(null);
  const [reason, setReason] = useState("");
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  if (allowedTransitions.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-500">
        This order is in a terminal status. No further transitions are available.
      </div>
    );
  }

  function executeTransition(rule: TransitionRule) {
    setFeedback(null);
    startTransition(async () => {
      const res = await updateOrderStatusAction(orderId, rule.to, reason || undefined);
      if (res.success) {
        setConfirmRule(null);
        setReason("");
        setFeedback({ ok: true, text: res.message });
        router.refresh();
      } else {
        setFeedback({ ok: false, text: res.message });
      }
    });
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
      <h2 className="text-base font-bold text-slate-900">Update Order Status</h2>

      {feedback && (
        <div
          role="alert"
          className={`rounded-xl px-3.5 py-2.5 text-sm font-medium ${
            feedback.ok
              ? "bg-emerald-50 text-emerald-800"
              : "bg-rose-50 text-rose-800"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {!confirmRule ? (
        <div className="flex flex-wrap gap-3">
          {allowedTransitions.map((rule) => (
            <button
              key={rule.to}
              type="button"
              disabled={isPending}
              onClick={() => {
                if (rule.requiresReason) {
                  setConfirmRule(rule);
                } else {
                  executeTransition(rule);
                }
              }}
              className={`rounded-xl px-4 py-2 text-sm font-semibold transition disabled:opacity-60 ${
                rule.variant === "danger"
                  ? "bg-rose-600 text-white hover:bg-rose-700"
                  : "bg-slate-900 text-white hover:bg-slate-800"
              }`}
            >
              {isPending ? "Updating..." : rule.label}
            </button>
          ))}
        </div>
      ) : (
        <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
          <p className="text-sm font-semibold text-slate-900">
            Confirm: {confirmRule.label}
          </p>
          <div>
            <label htmlFor="admin-reason" className="block text-xs font-medium text-slate-700">
              Reason (required)
            </label>
            <textarea
              id="admin-reason"
              rows={2}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Enter reason for audit trail..."
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-amber-500"
            />
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={isPending}
              onClick={() => executeTransition(confirmRule)}
              className="rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
            >
              {isPending ? "Saving..." : `Confirm ${confirmRule.label}`}
            </button>
            <button
              type="button"
              onClick={() => {
                setConfirmRule(null);
                setReason("");
              }}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
