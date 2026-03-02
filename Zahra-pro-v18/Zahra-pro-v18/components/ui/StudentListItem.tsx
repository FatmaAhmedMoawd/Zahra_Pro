import React from "react";
import { Student, SubscriptionStatus } from "../../types";
import { StatusBadge } from "./StatusBadge";
import { AlertTriangle } from "lucide-react";

interface StudentListItemProps {
  student: Student;
  groupName?: string;
  status?: SubscriptionStatus | "none";
  totalAbsences?: number;
  riskAbsenceThreshold?: number;
  onClick?: () => void;
  actions?: React.ReactNode;
  showContact?: boolean;
}

export const StudentListItem: React.FC<StudentListItemProps> = ({
  student,
  groupName,
  status = "none",
  totalAbsences = 0,
  riskAbsenceThreshold = 3,
  onClick,
  actions,
  showContact = false,
}) => {
  return (
    <div
      className={`p-4 flex flex-col sm:flex-row items-center justify-between gap-4 hover:bg-slate-50 transition-colors ${onClick ? "cursor-pointer group" : ""}`}
      onClick={onClick}
      onKeyDown={(e) => {
        if (onClick && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          onClick();
        }
      }}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
    >
      <div className="flex items-center gap-4 w-full sm:w-auto">
        <div className="relative">
          <div className="w-12 h-12 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-lg shrink-0 border border-blue-100 group-hover:scale-105 transition-transform shadow-sm">
            {student.name.charAt(0)}
          </div>
          {status !== "none" && (
            <div
              className={`absolute -bottom-0.5 -end-0.5 w-4 h-4 border-2 border-white rounded-full shadow-sm ${status === SubscriptionStatus.Active
                ? "bg-emerald-500"
                : status === SubscriptionStatus.PendingPayment
                  ? "bg-blue-500"
                  : "bg-red-500"
                }`}
            />
          )}
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2.5">
            <h3 className="font-bold text-slate-900 truncate group-hover:text-blue-600 transition-colors">
              {student.name}
            </h3>
            {(status === SubscriptionStatus.PendingPayment ||
              status === SubscriptionStatus.Expired ||
              status === SubscriptionStatus.Cancelled) && (
                <StatusBadge status={status} size="sm" showIcon={false} />
              )}
            {totalAbsences > riskAbsenceThreshold && (
              <div
                className="flex items-center gap-1 text-[11px] bg-red-50 text-red-700 px-2 py-0.5 rounded-md font-bold border border-red-100 shadow-sm"
                title={`كثير الغياب (${totalAbsences})`}
              >
                <AlertTriangle size={12} strokeWidth={2.5} />
                <span>!</span>
              </div>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-1.5 mt-1">
            <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
              {student.grade}
            </span>
            {groupName && (
              <>
                <span className="text-slate-300 text-[10px]">•</span>
                <span className="text-xs font-medium text-violet-600 bg-violet-50 px-2 py-0.5 rounded-md">
                  {groupName}
                </span>
              </>
            )}
            {showContact && (
              <>
                <span className="text-slate-300 text-[10px]">•</span>
                <span
                  className="text-xs font-mono font-medium text-slate-500"
                  dir="ltr"
                >
                  {student.phone}
                </span>
              </>
            )}
          </div>
        </div>
      </div>

      <div
        className="flex items-center gap-2 w-full sm:w-auto"
        onClick={(e) => onClick && e.stopPropagation()}
        onKeyDown={(e) => {
          if (onClick && (e.key === "Enter" || e.key === " ")) {
            e.stopPropagation();
          }
        }}
        role="presentation"
      >
        {actions}
      </div>
    </div>
  );
};
