import type { OrderStatus } from "@/models/Order";
import type { UserRole } from "@/models/User";

export const RETURN_WINDOW_DAYS = 7;

export type TransitionRule = {
  to: OrderStatus;
  allowedRoles: UserRole[];
  requiresReason: boolean;
  label: string;
  variant: "primary" | "danger" | "warning" | "neutral";
};

export const ORDER_TRANSITIONS: Record<OrderStatus, TransitionRule[]> = {
  PENDING: [
    { to: "CONFIRMED", allowedRoles: ["ADMIN"], requiresReason: false, label: "Confirm Order", variant: "primary" },
    { to: "REJECTED", allowedRoles: ["ADMIN"], requiresReason: true, label: "Reject Order", variant: "danger" },
    { to: "CANCELLED", allowedRoles: ["USER", "ADMIN"], requiresReason: true, label: "Cancel Order", variant: "danger" },
  ],
  CONFIRMED: [
    { to: "SHIPPED", allowedRoles: ["ADMIN"], requiresReason: false, label: "Mark Shipped", variant: "primary" },
    { to: "REJECTED", allowedRoles: ["ADMIN"], requiresReason: true, label: "Reject Order", variant: "danger" },
    { to: "CANCELLED", allowedRoles: ["USER", "ADMIN"], requiresReason: true, label: "Cancel Order", variant: "danger" },
  ],
  SHIPPED: [
    { to: "DELIVERED", allowedRoles: ["ADMIN"], requiresReason: false, label: "Mark Delivered", variant: "primary" },
  ],
  DELIVERED: [
    { to: "RETURN_REQUESTED", allowedRoles: ["USER"], requiresReason: true, label: "Request Return", variant: "warning" },
  ],
  RETURN_REQUESTED: [
    { to: "RETURNED", allowedRoles: ["ADMIN"], requiresReason: false, label: "Approve Return", variant: "primary" },
    { to: "RETURN_REJECTED", allowedRoles: ["ADMIN"], requiresReason: true, label: "Reject Return", variant: "danger" },
  ],
  CANCELLED: [],
  REJECTED: [],
  RETURNED: [],
  RETURN_REJECTED: [],
};

export const TERMINAL_STATUSES: ReadonlySet<OrderStatus> = new Set([
  "CANCELLED",
  "REJECTED",
  "RETURNED",
  "RETURN_REJECTED",
]);

export const STOCK_RESTORE_STATUSES: ReadonlySet<OrderStatus> = new Set([
  "CANCELLED",
  "REJECTED",
  "RETURNED",
]);

export function isReturnWindowOpen(deliveredAt?: Date | string | null, now = new Date()): boolean {
  if (!deliveredAt) return false;
  const deliveredDate = deliveredAt instanceof Date ? deliveredAt : new Date(deliveredAt);
  if (Number.isNaN(deliveredDate.getTime())) return false;
  const diffMs = now.getTime() - deliveredDate.getTime();
  return diffMs >= 0 && diffMs <= RETURN_WINDOW_DAYS * 24 * 60 * 60 * 1000;
}

export function getAllowedTransitions(
  currentStatus: OrderStatus,
  role: UserRole,
  deliveredAt?: Date | string | null
): TransitionRule[] {
  const rules = ORDER_TRANSITIONS[currentStatus] ?? [];
  return rules.filter((rule) => {
    if (!rule.allowedRoles.includes(role)) return false;
    if (rule.to === "RETURN_REQUESTED") {
      return isReturnWindowOpen(deliveredAt);
    }
    return true;
  });
}

export function validateTransition(
  currentStatus: OrderStatus,
  nextStatus: OrderStatus,
  role: UserRole,
  deliveredAt?: Date | string | null,
  reason?: string
): { valid: true; rule: TransitionRule } | { valid: false; message: string } {
  const rule = (ORDER_TRANSITIONS[currentStatus] ?? []).find((r) => r.to === nextStatus);
  if (!rule) {
    return {
      valid: false,
      message: `Transition from ${currentStatus} to ${nextStatus} is not allowed.`,
    };
  }
  if (!rule.allowedRoles.includes(role)) {
    return {
      valid: false,
      message: `Role ${role} is not permitted to change status to ${nextStatus}.`,
    };
  }
  if (nextStatus === "RETURN_REQUESTED" && !isReturnWindowOpen(deliveredAt)) {
    return {
      valid: false,
      message: `Return window (${RETURN_WINDOW_DAYS} days from delivery) has expired.`,
    };
  }
  if (rule.requiresReason && (!reason || reason.trim().length < 3)) {
    return {
      valid: false,
      message: "Please provide a reason (at least 3 characters).",
    };
  }
  return { valid: true, rule };
}

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; badgeClass: string }
> = {
  PENDING: { label: "Pending", badgeClass: "bg-amber-100 text-amber-800 border-amber-200" },
  CONFIRMED: { label: "Confirmed", badgeClass: "bg-blue-100 text-blue-800 border-blue-200" },
  SHIPPED: { label: "Shipped", badgeClass: "bg-indigo-100 text-indigo-800 border-indigo-200" },
  DELIVERED: { label: "Delivered", badgeClass: "bg-emerald-100 text-emerald-800 border-emerald-200" },
  CANCELLED: { label: "Cancelled", badgeClass: "bg-slate-100 text-slate-700 border-slate-200" },
  REJECTED: { label: "Rejected", badgeClass: "bg-rose-100 text-rose-800 border-rose-200" },
  RETURN_REQUESTED: { label: "Return Requested", badgeClass: "bg-orange-100 text-orange-800 border-orange-200" },
  RETURNED: { label: "Returned", badgeClass: "bg-purple-100 text-purple-800 border-purple-200" },
  RETURN_REJECTED: { label: "Return Rejected", badgeClass: "bg-red-100 text-red-800 border-red-200" },
};
