import React from "react";
import { SubscriptionWithDetails, Subscription } from "../../types";
import { SubscriptionListItem } from "../ui/SubscriptionListItem";
import {
  CreditCard,
  Edit2,
  History,
  RefreshCw,
  MessageCircle,
} from "lucide-react";
import { SubscriptionStatus } from "../../types";

interface MobileSubscriptionCardProps {
  sub: SubscriptionWithDetails;
  onReminder: (sub: SubscriptionWithDetails) => void;
  onPay: (subId: string) => void;
  onHistory: (sub: SubscriptionWithDetails) => void;
  onRenew: (sub: Subscription) => void;
  onEdit: (sub: Subscription) => void;
  onOpenProfile: (studentId: string) => void;
}

export const MobileSubscriptionCard: React.FC<MobileSubscriptionCardProps> = ({
  sub,
  onReminder,
  onPay,
  onHistory,
  onRenew,
  onEdit,
  onOpenProfile,
}) => {
  return (
    <SubscriptionListItem
      subscription={sub}
      showStudentInfo={true}
      expandable={true}
      showRemainingAmount={true}
      expandedContent={
        <>
          <div className="flex justify-between text-sm">
            <span className="text-slate-600 font-bold">الإجمالي:</span>
            <span className="font-mono font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded-md">
              {sub.totalAmount} ج.م
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-slate-600 font-bold">المدفوع:</span>
            <span className="font-mono font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">
              {sub.paidAmount} ج.م
            </span>
          </div>
          <div className="flex justify-between text-sm border-t border-slate-100 pt-3 mt-3">
            <span className="text-slate-600 font-bold">المتبقي:</span>
            <span
              className={`font-mono font-bold px-2 py-0.5 rounded-md ${sub.remainingAmount > 0 ? "text-red-600 bg-red-50" : "text-emerald-600 bg-emerald-50"}`}
            >
              {sub.remainingAmount} ج.م
            </span>
          </div>

          <div className="grid grid-cols-4 gap-2.5 pt-4">
            <button
              onClick={() => onReminder(sub)}
              className="flex flex-col items-center justify-center gap-1.5 py-2.5 min-h-[44px] bg-white border border-emerald-200 text-emerald-600 rounded-xl hover:bg-emerald-50 shadow-sm transition-colors"
            >
              <MessageCircle size={18} strokeWidth={2} />
              <span className="text-[10px] font-bold">تذكير</span>
            </button>
            {sub.remainingAmount > 0 && sub.isActive && (
              <button
                onClick={() => onPay(sub.id)}
                className="flex flex-col items-center justify-center gap-1.5 py-2.5 min-h-[44px] bg-blue-600 text-white rounded-xl hover:bg-blue-700 shadow-sm shadow-blue-200 transition-colors"
              >
                <CreditCard size={18} strokeWidth={2} />
                <span className="text-[10px] font-bold">دفع</span>
              </button>
            )}
            <button
              onClick={() => onHistory(sub)}
              className="flex flex-col items-center justify-center gap-1.5 py-2.5 min-h-[44px] bg-white border border-slate-200 text-slate-600 rounded-xl hover:bg-slate-50 shadow-sm transition-colors"
            >
              <History size={18} strokeWidth={2} />
              <span className="text-[10px] font-bold">سجل</span>
            </button>
            {(sub.status === SubscriptionStatus.Expired ||
              sub.status === SubscriptionStatus.ExpiringSoon ||
              sub.status === SubscriptionStatus.Cancelled) && (
                <button
                  onClick={() => onRenew(sub)}
                  className="flex flex-col items-center justify-center gap-1.5 py-2.5 min-h-[44px] bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 shadow-sm shadow-emerald-200 transition-colors"
                >
                  <RefreshCw size={18} strokeWidth={2} />
                  <span className="text-[10px] font-bold">تجديد</span>
                </button>
              )}
            <button
              onClick={() => onEdit(sub)}
              className="flex flex-col items-center justify-center gap-1.5 py-2.5 min-h-[44px] bg-white border border-slate-200 text-slate-600 rounded-xl hover:bg-slate-50 shadow-sm transition-colors"
            >
              <Edit2 size={18} strokeWidth={2} />
              <span className="text-[10px] font-bold">تعديل</span>
            </button>
          </div>

          <div className="pt-4 text-center">
            <button
              onClick={() => onOpenProfile(sub.studentId)}
              className="text-blue-600 text-xs font-bold hover:underline hover:text-blue-700 transition-colors"
            >
              عرض ملف الطالب
            </button>
          </div>
        </>
      }
    />
  );
};
