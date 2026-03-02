import React from "react";
import { AlertCircle } from "lucide-react";

interface FinancialSummaryProps {
  currentMonthName: string;
  netProfit: number;
  revenue: number;
  expenses: number;
  expiringSoon: number;
}

export const FinancialSummary: React.FC<FinancialSummaryProps> = ({
  currentMonthName,
  netProfit,
  revenue,
  expenses,
  expiringSoon,
}) => {
  return (
    <div className="bg-slate-900 rounded-[2rem] p-5 sm:p-8 text-white shadow-xl flex flex-col justify-between relative overflow-hidden">
      {/* Decorative background elements */}
      <div className="absolute top-0 end-0 w-64 h-64 bg-blue-500/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3"></div>
      <div className="absolute bottom-0 start-0 w-48 h-48 bg-emerald-500/20 rounded-full blur-3xl translate-y-1/2 -translate-x-1/3"></div>

      <div className="relative z-10 mb-6">
        <h3 className="text-slate-400 font-bold text-sm uppercase tracking-wider mb-8">
          الوضع المالي ({currentMonthName})
        </h3>
        <div className="space-y-8">
          <div>
            <p className="text-slate-400 text-sm font-medium mb-2">
              صافي الربح
            </p>
            <h2
              className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight"
              dir="ltr"
            >
              {netProfit.toLocaleString()}{" "}
              <span className="text-lg text-slate-400 font-medium">ج.م</span>
            </h2>
          </div>
          <div className="grid grid-cols-2 gap-6">
            <div className="bg-slate-800/40 p-4 rounded-2xl border border-slate-700/50">
              <p className="text-slate-400 text-xs font-medium mb-1.5">
                الإيرادات
              </p>
              <p className="text-xl font-bold text-emerald-400">
                {revenue.toLocaleString()}
              </p>
            </div>
            <div className="bg-slate-800/40 p-4 rounded-2xl border border-slate-700/50">
              <p className="text-slate-400 text-xs font-medium mb-1.5">
                المصروفات
              </p>
              <p className="text-xl font-bold text-rose-400">
                {expenses.toLocaleString()}
              </p>
            </div>
          </div>
        </div>
      </div>
      <div className="relative z-10 mt-6 pt-6 border-t border-slate-800">
        <div className="flex items-center justify-between bg-amber-500/10 p-4 rounded-2xl border border-amber-500/20">
          <span className="text-sm font-bold text-amber-400 flex items-center gap-2">
            <AlertCircle size={20} strokeWidth={2} /> اشتراكات تنتهي قريباً
          </span>
          <span className="bg-amber-500/20 text-amber-400 px-3.5 py-1.5 rounded-xl text-sm font-bold">
            {expiringSoon}
          </span>
        </div>
      </div>
    </div>
  );
};
