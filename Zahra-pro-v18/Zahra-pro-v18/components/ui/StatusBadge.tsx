import React from "react";
import {
  CheckCircle,
  Clock,
  AlertTriangle,
  XCircle,
  Ban,
  Check,
  X,
  AlertCircle as AlertIcon,
  User,
} from "lucide-react";
import { SubscriptionStatus } from "../../types";

type StatusType = string;

interface StatusBadgeProps {
  status: StatusType;
  size?: "sm" | "md";
  showIcon?: boolean;
  className?: string;
}

export const getStatusConfig = (status: StatusType) => {
  switch (status as unknown) {
    // Subscription Statuses
    case SubscriptionStatus.Active:
      return {
        color: "bg-emerald-50 text-emerald-700 border-emerald-200 shadow-sm",
        icon: CheckCircle,
        label: "نشط",
      };
    case SubscriptionStatus.ExpiringSoon:
      return {
        color: "bg-amber-50 text-amber-700 border-amber-200 shadow-sm",
        icon: Clock,
        label: "ينتهي قريباً",
      };
    case SubscriptionStatus.PendingPayment:
      return {
        color: "bg-blue-50 text-blue-700 border-blue-200 shadow-sm",
        icon: AlertTriangle,
        label: "بانتظار الدفع",
      };
    case SubscriptionStatus.Expired:
      return {
        color: "bg-red-50 text-red-700 border-red-200 shadow-sm",
        icon: XCircle,
        label: "منتهي",
      };
    case SubscriptionStatus.Cancelled:
      return {
        color: "bg-slate-100 text-slate-700 border-slate-200 shadow-sm",
        icon: Ban,
        label: "ملغي",
      };

    // Attendance Statuses
    case "present":
      return {
        color: "bg-emerald-50 text-emerald-700 border-emerald-200 shadow-sm",
        icon: Check,
        label: "حضور",
      };
    case "absent":
      return {
        color: "bg-red-50 text-red-700 border-red-200 shadow-sm",
        icon: X,
        label: "غياب",
      };
    case "excused":
      return {
        color: "bg-amber-50 text-amber-700 border-amber-200 shadow-sm",
        icon: AlertIcon,
        label: "عذر",
      };

    // Default/Other
    case "new":
      return {
        color: "bg-blue-50 text-blue-700 border-blue-200 shadow-sm",
        icon: User,
        label: "جديد",
      };
    default:
      return {
        color: "bg-slate-50 text-slate-700 border-slate-200 shadow-sm",
        icon: AlertIcon,
        label: status,
      };
  }
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  size = "md",
  showIcon = true,
  className = "",
}) => {
  const config = getStatusConfig(status);
  const Icon = config.icon;

  const sizeClasses =
    size === "sm"
      ? "text-[11px] px-2.5 py-0.5 gap-1.5"
      : "text-xs px-3 py-1 gap-2";

  return (
    <span
      className={`inline-flex items-center rounded-md font-bold border ${config.color} ${sizeClasses} ${className}`}
    >
      {showIcon && <Icon size={size === "sm" ? 12 : 14} strokeWidth={2.5} />}
      <span>{config.label}</span>
    </span>
  );
};
