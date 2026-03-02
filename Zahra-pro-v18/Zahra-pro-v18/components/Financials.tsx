import React, { useState, useMemo, useEffect } from "react";
import { Expenses } from "./Expenses";
import { TransactionLedger } from "./financials/TransactionLedger";
import { ActiveSubscriptions } from "./financials/ActiveSubscriptions";
import {
  CreditCard,
  Wallet,
  TrendingUp,
  TrendingDown,
  DollarSign,
  LayoutDashboard,
} from "lucide-react";
import { useStore } from "../store";
import { useUiStore } from "../uiStore";
import { PageHeader } from "./ui/PageHeader";

export const Financials: React.FC = () => {
  // PREVENTIVE COMMENT: When adding a new tab here, ensure you add the corresponding component in the render section below
  const [activeTab, setActiveTab] = useState<"overview" | "expenses">(
    "overview",
  );
  const { subscriptions, expenses } = useStore();
  const { tempState, setTempState } = useUiStore();

  useEffect(() => {
    if (
      tempState.targetTab === "subscriptions" || // Map old 'subscriptions' tab to 'overview'
      tempState.targetTab === "expenses"
    ) {
      setActiveTab(tempState.targetTab === "subscriptions" ? "overview" : "expenses");
      setTempState({ targetTab: undefined });
    }
  }, [tempState, setTempState]);

  const stats = useMemo(() => {
    const totalIncome = subscriptions.reduce(
      (acc, sub) => acc + sub.paidAmount,
      0,
    );
    const totalExpenses = expenses.reduce((acc, exp) => acc + exp.amount, 0);
    const netProfit = totalIncome - totalExpenses;

    return { totalIncome, totalExpenses, netProfit };
  }, [subscriptions, expenses]);

  return (
    <div className="space-y-6 md:space-y-8 animate-in fade-in duration-500 min-w-0 overflow-x-hidden">
      <PageHeader
        title="الإدارة المالية"
        description="متابعة الإيرادات، المصروفات، وصافي الأرباح"
      />

      {/* Unified Financial Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 hover:border-emerald-200 transition-colors flex items-center justify-between gap-4">
          <div className="min-w-0 flex-1">
            <p className="text-slate-500 font-medium text-sm mb-1.5">
              إجمالي الإيرادات (الاشتراكات)
            </p>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-emerald-600 truncate">
              {stats.totalIncome.toLocaleString()}{" "}
              <span className="text-lg font-bold text-emerald-400">ج.م</span>
            </h3>
          </div>
          <div className="bg-emerald-50 p-4 rounded-2xl text-emerald-600 shadow-sm">
            <TrendingUp size={28} strokeWidth={2} />
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 hover:border-red-200 transition-colors flex items-center justify-between gap-4">
          <div className="min-w-0 flex-1">
            <p className="text-slate-500 font-medium text-sm mb-1.5">
              إجمالي المصروفات
            </p>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-red-600 truncate">
              {stats.totalExpenses.toLocaleString()}{" "}
              <span className="text-lg font-bold text-red-400">ج.م</span>
            </h3>
          </div>
          <div className="bg-red-50 p-4 rounded-2xl text-red-600 shadow-sm">
            <TrendingDown size={28} strokeWidth={2} />
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 hover:border-blue-200 transition-colors flex items-center justify-between gap-4">
          <div className="min-w-0 flex-1">
            <p className="text-slate-500 font-medium text-sm mb-1.5">
              صافي الربح
            </p>
            <h3
              className={`text-2xl sm:text-3xl font-extrabold truncate ${stats.netProfit >= 0 ? "text-blue-600" : "text-red-600"}`}
            >
              {stats.netProfit.toLocaleString()}{" "}
              <span
                className={`text-lg font-bold ${stats.netProfit >= 0 ? "text-blue-400" : "text-red-400"}`}
              >
                ج.م
              </span>
            </h3>
          </div>
          <div
            className={`${stats.netProfit >= 0 ? "bg-blue-50 text-blue-600" : "bg-red-50 text-red-600"} p-4 rounded-2xl shadow-sm`}
          >
            <DollarSign size={28} strokeWidth={2} />
          </div>
        </div>
      </div>

      <div className="bg-white p-2.5 rounded-3xl shadow-sm border border-slate-200 flex flex-col gap-3">
        <div className="flex p-1.5 bg-slate-100/80 rounded-2xl">
          <button
            onClick={() => setActiveTab("overview")}
            className={`flex-1 py-3 text-xs sm:text-sm font-bold rounded-xl transition-all flex items-center justify-center gap-2 whitespace-nowrap outline-none focus-visible:ring-2 focus-visible:ring-blue-500/20 ${activeTab === "overview" ? "bg-white text-blue-600 shadow-sm" : "text-slate-500 hover:text-slate-700 hover:bg-slate-200/50"}`}
          >
            <LayoutDashboard size={18} strokeWidth={2} className="hidden sm:block shrink-0" />
            نظرة عامة
          </button>
          <button
            onClick={() => setActiveTab("expenses")}
            className={`flex-1 py-3 text-xs sm:text-sm font-bold rounded-xl transition-all flex items-center justify-center gap-2 whitespace-nowrap outline-none focus-visible:ring-2 focus-visible:ring-blue-500/20 ${activeTab === "expenses" ? "bg-white text-blue-600 shadow-sm" : "text-slate-500 hover:text-slate-700 hover:bg-slate-200/50"}`}
          >
            <Wallet size={18} strokeWidth={2} className="hidden sm:block shrink-0" />
            المصروفات
          </button>
        </div>
      </div>

      <div className="mt-6">
        {activeTab === "overview" && (
          <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
            <ActiveSubscriptions />
            <TransactionLedger />
          </div>
        )}
        {activeTab === "expenses" && <Expenses />}
      </div>
    </div>
  );
};
