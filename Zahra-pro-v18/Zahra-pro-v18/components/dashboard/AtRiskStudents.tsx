import React from "react";
import {
  AlertTriangle,
  Phone,
  Wallet,
  AlertCircle,
  TrendingUp,
} from "lucide-react";
import { formatWhatsAppUrl } from "../../utils";
import { Student } from "../../types";

interface AtRiskStudent extends Student {
  debt: number;
  totalAbsences: number;
  riskType: "debt" | "attendance" | "both";
}

interface AtRiskStudentsProps {
  studentsAtRisk: AtRiskStudent[];
  onStudentClick: (studentId: string) => void;
}

export const AtRiskStudents: React.FC<AtRiskStudentsProps> = ({
  studentsAtRisk,
  onStudentClick,
}) => {
  return (
    <div className="bg-white p-6 md:p-8 rounded-[2rem] shadow-sm border border-slate-200 flex flex-col h-full">
      <div className="flex justify-between items-center mb-8">
        <h3 className="text-xl font-bold text-slate-900 flex items-center gap-3">
          <div className="p-2.5 bg-red-50 text-red-600 rounded-xl shadow-sm border border-red-100/50">
            <AlertTriangle size={22} strokeWidth={2} />
          </div>
          تنبيهات هامة
        </h3>
      </div>

      <div className="flex-1 overflow-y-auto max-h-[400px] space-y-3 me-1 custom-scrollbar">
        {studentsAtRisk.length > 0 ? (
          studentsAtRisk.slice(0, 5).map((student) => (
            <div
              key={student.id}
              className="p-4 border border-red-100 bg-red-50/50 rounded-2xl hover:bg-red-50 hover:border-red-200 transition-all group"
            >
              <div className="flex justify-between items-start mb-3">
                <div
                  className="font-bold text-slate-900 text-sm cursor-pointer group-hover:text-blue-600 transition-colors"
                  onClick={() => onStudentClick(student.id)}
                >
                  {student.name}
                </div>
                <a
                  href={
                    formatWhatsAppUrl(
                      student.parentPhone,
                      `مرحباً، نرجو الاهتمام بوضع الطالب (${student.name}) حيث يوجد ملاحظات هامة.`,
                    ) || "#"
                  }
                  target="_blank"
                  className="text-emerald-600 hover:text-white bg-emerald-50 hover:bg-emerald-500 p-2.5 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl transition-all shadow-sm border border-emerald-100 hover:border-emerald-500 focus-visible:ring-2 focus-visible:ring-emerald-500/30"
                  aria-label="تواصل عبر واتساب"
                >
                  <Phone size={16} strokeWidth={2} />
                </a>
              </div>
              <div className="flex gap-2 text-[11px]">
                {(student.riskType === "debt" ||
                  student.riskType === "both") && (
                    <span className="text-red-700 font-bold bg-white px-2.5 py-1.5 rounded-lg border border-red-100 flex items-center gap-1.5 shadow-sm">
                      <Wallet size={14} strokeWidth={2} /> مستحقات: {student.debt}{" "}
                      <span className="text-[10px] opacity-70">ج.م</span>
                    </span>
                  )}
                {(student.riskType === "attendance" ||
                  student.riskType === "both") && (
                    <span className="text-amber-700 font-bold bg-white px-2.5 py-1.5 rounded-lg border border-amber-100 flex items-center gap-1.5 shadow-sm">
                      <AlertCircle size={14} strokeWidth={2} /> غياب:{" "}
                      {student.totalAbsences}{" "}
                      <span className="text-[10px] opacity-70">حصة</span>
                    </span>
                  )}
              </div>
            </div>
          ))
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-center text-slate-500 py-8">
            <div className="bg-emerald-50 p-5 rounded-3xl mb-4 shadow-sm border border-emerald-100/50">
              <TrendingUp
                size={36}
                className="text-emerald-500"
                strokeWidth={1.5}
              />
            </div>
            <p className="text-sm font-bold text-slate-600">
              ممتاز! لا توجد تنبيهات حالياً
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
