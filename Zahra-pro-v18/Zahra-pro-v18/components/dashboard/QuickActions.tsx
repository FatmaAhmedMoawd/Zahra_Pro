import React from "react";
import { UserPlus, PlusCircle, ClipboardCheck, ScrollText } from "lucide-react";

interface QuickActionsProps {
  onAction: (tab: string, action?: "create") => void;
}

export const QuickActions: React.FC<QuickActionsProps> = ({ onAction }) => {
  return (
    <div>
      <h3 className="text-sm font-bold text-slate-500 mb-4 uppercase tracking-wider flex items-center gap-2">
        <div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div>
        إجراءات سريعة
      </h3>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <button
          onClick={() => onAction("students", "create")}
          className="bg-white p-4 sm:p-5 rounded-3xl border border-slate-200 shadow-sm hover:border-blue-300 hover:shadow-md hover:-translate-y-1 transition-all flex flex-col items-center gap-3 group focus-visible:ring-2 focus-visible:ring-blue-500/20 focus-visible:ring-offset-2 outline-none"
        >
          <div className="p-3 sm:p-4 bg-blue-50 text-blue-600 rounded-2xl group-hover:bg-blue-600 group-hover:text-white transition-colors shadow-sm border border-blue-100/50 group-hover:border-blue-600">
            <UserPlus size={26} strokeWidth={1.5} />
          </div>
          <span className="text-sm font-bold text-slate-700 group-hover:text-slate-900 transition-colors">
            تسجيل طالب
          </span>
        </button>

        <button
          onClick={() => onAction("subscriptions", "create")}
          className="bg-white p-4 sm:p-5 rounded-3xl border border-slate-200 shadow-sm hover:border-emerald-300 hover:shadow-md hover:-translate-y-1 transition-all flex flex-col items-center gap-3 group focus-visible:ring-2 focus-visible:ring-blue-500/20 focus-visible:ring-offset-2 outline-none"
        >
          <div className="p-3 sm:p-4 bg-emerald-50 text-emerald-600 rounded-2xl group-hover:bg-emerald-600 group-hover:text-white transition-colors shadow-sm border border-emerald-100/50 group-hover:border-emerald-600">
            <PlusCircle size={26} strokeWidth={1.5} />
          </div>
          <span className="text-sm font-bold text-slate-700 group-hover:text-slate-900 transition-colors">
            اشتراك جديد
          </span>
        </button>

        <button
          onClick={() => onAction("attendance")}
          className="bg-white p-4 sm:p-5 rounded-3xl border border-slate-200 shadow-sm hover:border-indigo-300 hover:shadow-md hover:-translate-y-1 transition-all flex flex-col items-center gap-3 group focus-visible:ring-2 focus-visible:ring-blue-500/20 focus-visible:ring-offset-2 outline-none"
        >
          <div className="p-3 sm:p-4 bg-indigo-50 text-indigo-600 rounded-2xl group-hover:bg-indigo-600 group-hover:text-white transition-colors shadow-sm border border-indigo-100/50 group-hover:border-indigo-600">
            <ClipboardCheck size={26} strokeWidth={1.5} />
          </div>
          <span className="text-sm font-bold text-slate-700 group-hover:text-slate-900 transition-colors">
            تسجيل الحضور
          </span>
        </button>

        <button
          onClick={() => onAction("exams")}
          className="bg-white p-4 sm:p-5 rounded-3xl border border-slate-200 shadow-sm hover:border-violet-300 hover:shadow-md hover:-translate-y-1 transition-all flex flex-col items-center gap-3 group focus-visible:ring-2 focus-visible:ring-blue-500/20 focus-visible:ring-offset-2 outline-none"
        >
          <div className="p-3 sm:p-4 bg-violet-50 text-violet-600 rounded-2xl group-hover:bg-violet-600 group-hover:text-white transition-colors shadow-sm border border-violet-100/50 group-hover:border-violet-600">
            <ScrollText size={26} strokeWidth={1.5} />
          </div>
          <span className="text-sm font-bold text-slate-700 group-hover:text-slate-900 transition-colors">
            إدخال الدرجات
          </span>
        </button>
      </div>
    </div>
  );
};
