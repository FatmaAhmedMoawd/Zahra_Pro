import React, { useState, useMemo } from "react";
import { PaymentListItem } from "../../ui/PaymentListItem";
import { StatusBadge } from "../../ui/StatusBadge";
import { SubscriptionWithDetails, Payment, StudentStats } from "../../../types";
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  ChevronDown,
  ChevronUp,
  Banknote,
  CalendarRange,
  Receipt,
} from "lucide-react";

interface StudentFinancialProps {
  subscriptions: SubscriptionWithDetails[];
  payments: Payment[];
  stats: StudentStats;
}

/* ── Subscription Card ──────────────────────────────────── */

interface SubscriptionCardProps {
  subscription: SubscriptionWithDetails;
  payments: Payment[];
  defaultExpanded?: boolean;
}

const SubscriptionCard: React.FC<SubscriptionCardProps> = ({
  subscription,
  payments,
  defaultExpanded = false,
}) => {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const remaining = subscription.totalAmount - subscription.paidAmount;

  return (
    <div
      className={`bg-white rounded-2xl border shadow-sm overflow-hidden transition-all ${expanded ? "ring-1 ring-blue-200 border-blue-200" : "border-slate-200 hover:border-slate-300"
        }`}
    >
      {/* Card header – clickable */}
      <button
        className="w-full text-start p-4 sm:p-5 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 rounded-t-2xl"
        onClick={() => setExpanded((v) => !v)}
        aria-expanded={expanded}
      >
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-2 flex-wrap">
            <StatusBadge status={subscription.status} size="sm" />
            <span className="text-xs text-slate-400 font-mono bg-slate-50 px-2 py-0.5 rounded">
              #{subscription.id.slice(-6)}
            </span>
          </div>
          <div className="flex items-center gap-1 text-slate-400">
            <span className="text-xs font-bold">
              {payments.length} {payments.length === 1 ? "دفعة" : "دفعات"}
            </span>
            {expanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
          </div>
        </div>

        {/* Dates */}
        <div className="flex items-center gap-3 text-sm mb-4">
          <div className="flex items-center gap-1.5 text-slate-600">
            <CalendarRange size={14} className="text-slate-400 shrink-0" />
            <span className="font-mono font-bold">{subscription.startDate}</span>
            <span className="text-slate-300">←</span>
            <span className="font-mono font-bold">{subscription.endDate}</span>
          </div>
        </div>

        {/* Amounts strip */}
        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          <div className="bg-slate-50 rounded-xl p-2.5 sm:p-3 border border-slate-100 text-center">
            <p className="text-[10px] sm:text-xs text-slate-500 font-bold mb-0.5">القيمة</p>
            <p className="font-extrabold text-slate-900 text-sm sm:text-base">
              {subscription.totalAmount}{" "}
              <span className="text-[10px] text-slate-400">ج.م</span>
            </p>
          </div>
          <div className="bg-emerald-50 rounded-xl p-2.5 sm:p-3 border border-emerald-100 text-center">
            <p className="text-[10px] sm:text-xs text-emerald-600 font-bold mb-0.5">المدفوع</p>
            <p className="font-extrabold text-emerald-700 text-sm sm:text-base">
              {subscription.paidAmount}{" "}
              <span className="text-[10px] text-emerald-400">ج.م</span>
            </p>
          </div>
          <div
            className={`rounded-xl p-2.5 sm:p-3 border text-center ${remaining > 0
              ? "bg-red-50 border-red-100"
              : "bg-emerald-50 border-emerald-100"
              }`}
          >
            <p
              className={`text-[10px] sm:text-xs font-bold mb-0.5 ${remaining > 0 ? "text-red-500" : "text-emerald-600"
                }`}
            >
              المتبقي
            </p>
            <p
              className={`font-extrabold text-sm sm:text-base ${remaining > 0 ? "text-red-600" : "text-emerald-700"
                }`}
            >
              {remaining}{" "}
              <span
                className={`text-[10px] ${remaining > 0 ? "text-red-400" : "text-emerald-400"}`}
              >
                ج.م
              </span>
            </p>
          </div>
        </div>
      </button>

      {/* Expanded payments list */}
      {expanded && (
        <div className="border-t border-slate-100 bg-slate-50/60 animate-in slide-in-from-top-2 duration-200">
          <div className="px-4 sm:px-5 py-3 flex items-center gap-2 border-b border-slate-100">
            <Receipt size={14} className="text-slate-400" />
            <h4 className="text-xs font-bold text-slate-500">سجل المدفوعات لهذا الاشتراك</h4>
          </div>
          {payments.length > 0 ? (
            <div className="p-3 sm:p-4 space-y-2">
              {payments.map((pay) => (
                <PaymentListItem key={pay.id} payment={pay} />
              ))}
            </div>
          ) : (
            <p className="p-6 text-center text-sm text-slate-400">
              لا توجد مدفوعات مسجلة لهذا الاشتراك
            </p>
          )}
        </div>
      )}
    </div>
  );
};

/* ── Main Component ─────────────────────────────────────── */

export const StudentFinancial: React.FC<StudentFinancialProps> = ({
  subscriptions,
  payments,
  stats,
}) => {
  // Group payments by subscription
  const paymentsBySubscription = useMemo(() => {
    const map: Record<string, Payment[]> = {};
    for (const pay of payments) {
      if (!map[pay.subscriptionId]) map[pay.subscriptionId] = [];
      map[pay.subscriptionId].push(pay);
    }
    return map;
  }, [payments]);

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* ── Financial Summary ── */}
      {/* Mobile: compact horizontal strip */}
      <div className="flex sm:hidden items-stretch gap-2">
        <div className="flex-1 bg-white p-3 rounded-xl border border-slate-200 text-center">
          <p className="text-[10px] text-slate-400 font-bold mb-1">المستحق</p>
          <p className="text-base font-extrabold text-slate-900">
            {(stats.balance + stats.totalPaid).toLocaleString()}
          </p>
          <p className="text-[10px] text-slate-400">ج.م</p>
        </div>
        <div className="flex-1 bg-emerald-50 p-3 rounded-xl border border-emerald-100 text-center">
          <p className="text-[10px] text-emerald-500 font-bold mb-1">المدفوع</p>
          <p className="text-base font-extrabold text-emerald-600">
            {stats.totalPaid.toLocaleString()}
          </p>
          <p className="text-[10px] text-emerald-400">ج.م</p>
        </div>
        <div
          className={`flex-1 p-3 rounded-xl border text-center ${stats.balance > 0
              ? "bg-red-50 border-red-100"
              : "bg-emerald-50 border-emerald-100"
            }`}
        >
          <p className={`text-[10px] font-bold mb-1 ${stats.balance > 0 ? "text-red-400" : "text-emerald-500"}`}>
            الرصيد
          </p>
          <p className={`text-base font-extrabold ${stats.balance > 0 ? "text-red-600" : "text-emerald-600"}`}>
            {stats.balance > 0 ? `-${stats.balance.toLocaleString()}` : "0"}
          </p>
          <p className={`text-[10px] ${stats.balance > 0 ? "text-red-400" : "text-emerald-400"}`}>ج.م</p>
        </div>
      </div>

      {/* Desktop: detailed cards */}
      <div className="hidden sm:grid grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 hover:border-blue-200 transition-colors">
          <div className="flex items-center gap-2 mb-2">
            <div className="p-1.5 bg-blue-50 rounded-lg text-blue-600">
              <Banknote size={16} strokeWidth={2.5} />
            </div>
            <p className="text-sm text-slate-500 font-bold">إجمالي المستحق</p>
          </div>
          <p className="text-2xl font-extrabold text-slate-900">
            {(stats.balance + stats.totalPaid).toLocaleString()}{" "}
            <span className="text-sm font-bold text-slate-400">ج.م</span>
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 hover:border-emerald-200 transition-colors">
          <div className="flex items-center gap-2 mb-2">
            <div className="p-1.5 bg-emerald-50 rounded-lg text-emerald-600">
              <TrendingUp size={16} strokeWidth={2.5} />
            </div>
            <p className="text-sm text-slate-500 font-bold">إجمالي المدفوع</p>
          </div>
          <p className="text-2xl font-extrabold text-emerald-600">
            {stats.totalPaid.toLocaleString()}{" "}
            <span className="text-sm font-bold text-emerald-400">ج.م</span>
          </p>
        </div>

        <div
          className={`bg-white p-5 rounded-2xl shadow-sm border transition-colors ${stats.balance > 0
              ? "border-red-200 hover:border-red-300"
              : "border-emerald-200 hover:border-emerald-300"
            }`}
        >
          <div className="flex items-center gap-2 mb-2">
            <div
              className={`p-1.5 rounded-lg ${stats.balance > 0
                  ? "bg-red-50 text-red-600"
                  : "bg-emerald-50 text-emerald-600"
                }`}
            >
              {stats.balance > 0 ? (
                <TrendingDown size={16} strokeWidth={2.5} />
              ) : (
                <Wallet size={16} strokeWidth={2.5} />
              )}
            </div>
            <p className="text-sm text-slate-500 font-bold">الرصيد المتبقي</p>
          </div>
          <p
            className={`text-2xl font-extrabold ${stats.balance > 0 ? "text-red-600" : "text-emerald-600"
              }`}
          >
            {stats.balance > 0 ? `-${stats.balance.toLocaleString()}` : "0"}{" "}
            <span
              className={`text-sm font-bold ${stats.balance > 0 ? "text-red-400" : "text-emerald-400"
                }`}
            >
              ج.م
            </span>
          </p>
        </div>
      </div>

      {/* ── Subscriptions with inline payments ── */}
      <div>
        <div className="flex items-center gap-2 mb-3 sm:mb-4">
          <h3 className="text-base sm:text-lg font-bold text-slate-900">الاشتراكات</h3>
          <span className="text-xs font-bold bg-blue-100 text-blue-700 px-2 py-0.5 rounded-md">
            {subscriptions.length}
          </span>
        </div>

        {subscriptions.length > 0 ? (
          <div className="space-y-3 sm:space-y-4">
            {subscriptions.map((sub, idx) => (
              <SubscriptionCard
                key={sub.id}
                subscription={sub}
                payments={paymentsBySubscription[sub.id] || []}
                defaultExpanded={idx === 0}
              />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8 sm:p-12 text-center">
            <Wallet size={40} className="mx-auto mb-3 text-slate-300" />
            <p className="text-slate-500 font-bold">لا توجد اشتراكات</p>
            <p className="text-sm text-slate-400 mt-1">لم يتم تسجيل أي اشتراكات لهذا الطالب بعد</p>
          </div>
        )}
      </div>
    </div>
  );
};
