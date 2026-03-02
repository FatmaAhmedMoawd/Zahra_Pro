import React, { useState } from "react";
import { SubscriptionWithDetails, SubscriptionStatus } from "../../types";
import { StatusBadge } from "./StatusBadge";
import { ChevronDown, ChevronUp } from "lucide-react";

interface SubscriptionListItemProps {
  subscription: SubscriptionWithDetails;
  showStudentInfo?: boolean;
  onClick?: () => void;
  actions?: React.ReactNode;
  expandable?: boolean;
  expandedContent?: React.ReactNode;
  showRemainingAmount?: boolean;
}

export const SubscriptionListItem: React.FC<SubscriptionListItemProps> = ({
  subscription,
  showStudentInfo = false,
  onClick,
  actions,
  expandable = false,
  expandedContent,
  showRemainingAmount = false,
}) => {
  const [expanded, setExpanded] = useState(false);

  const handleClick = () => {
    if (expandable) {
      setExpanded(!expanded);
    }
    if (onClick) {
      onClick();
    }
  };

  return (
    <div
      className={`bg-white rounded-3xl border shadow-sm relative overflow-hidden transition-all ${onClick || expandable ? "cursor-pointer hover:border-blue-300 hover:shadow-md" : "border-slate-200"}
        ${subscription.status === SubscriptionStatus.Active ? "border-emerald-200" : ""}
        ${subscription.status === SubscriptionStatus.ExpiringSoon ? "border-amber-200" : ""}
        ${subscription.status === SubscriptionStatus.PendingPayment ? "border-blue-200" : ""}
        ${subscription.status === SubscriptionStatus.Expired ? "border-red-200" : ""}
        ${subscription.status === SubscriptionStatus.Cancelled ? "border-slate-200 bg-slate-50/50" : ""}
      `}
    >
      <div
        className="p-5"
        onClick={handleClick}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            handleClick();
          }
        }}
        role="button"
        tabIndex={0}
      >
        {showStudentInfo && subscription.student && (
          <div className="flex items-center gap-3 mb-4 pb-4 border-b border-slate-100">
            <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center font-bold shrink-0 border border-blue-100 shadow-sm">
              {subscription.student.name.charAt(0)}
            </div>
            <div>
              <h3
                className={`font-bold text-base ${subscription.status === SubscriptionStatus.Cancelled ? "text-slate-400 line-through" : "text-slate-900"}`}
              >
                {subscription.student.name}
              </h3>
              <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md mt-1 inline-block">
                {subscription.student.grade}
              </span>
            </div>
          </div>
        )}

        <div className="flex justify-between items-start mb-3">
          <div className="flex flex-col">
            <span className="text-sm font-mono text-slate-700 font-bold">
              {subscription.startDate}
            </span>
            <span className="text-xs font-medium text-slate-500 mt-0.5">
              تاريخ البدء
            </span>
          </div>
          <div className="text-start">
            <span className="text-sm font-mono text-slate-700 font-bold">
              {subscription.endDate}
            </span>
            <p className="text-xs font-medium text-slate-500 mt-0.5">
              تاريخ الانتهاء
            </p>
          </div>
        </div>

        <div className="border-t border-slate-100 mt-4 pt-4 flex items-center justify-between">
          <StatusBadge status={subscription.status} size="sm" />
          <div className="text-start flex items-center gap-3">
            {showRemainingAmount ? (
              <div className="text-start">
                <span className="text-[10px] font-bold text-slate-500 block mb-0.5 uppercase tracking-wider">
                  المتبقي
                </span>
                <span
                  className={`font-bold font-mono text-lg ${subscription.remainingAmount > 0 ? "text-red-600" : "text-emerald-600"}`}
                >
                  {subscription.remainingAmount}{" "}
                  <span className="text-xs font-sans">ج.م</span>
                </span>
              </div>
            ) : (
              <div>
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                  القيمة:
                </span>
                <span className="font-bold text-slate-900 mx-1">
                  {subscription.totalAmount}
                </span>
                <span className="text-xs font-medium text-slate-500">ج.م</span>
              </div>
            )}
            {expandable && (
              <button
                className="p-1.5 rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors ms-2"
                onClick={(e) => {
                  e.stopPropagation();
                  setExpanded(!expanded);
                }}
              >
                {expanded ? (
                  <ChevronUp size={20} strokeWidth={2} />
                ) : (
                  <ChevronDown size={20} strokeWidth={2} />
                )}
              </button>
            )}
          </div>
        </div>

        {actions && !expandable && (
          <div
            className="border-t border-slate-100 mt-4 pt-4 flex items-center gap-2"
            onClick={(e) => e.stopPropagation()}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.stopPropagation();
              }
            }}
            role="presentation"
          >
            {actions}
          </div>
        )}
      </div>

      {expandable && expanded && expandedContent && (
        <div
          className="border-t border-slate-100 bg-slate-50/50 p-5 space-y-4 animate-in slide-in-from-top-2"
          onClick={(e) => e.stopPropagation()}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.stopPropagation();
            }
          }}
          role="presentation"
        >
          {expandedContent}
        </div>
      )}
    </div>
  );
};
