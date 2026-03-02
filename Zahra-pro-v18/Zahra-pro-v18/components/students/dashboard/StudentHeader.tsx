import React from "react";
import { Student, StudentStats } from "../../../types";
import {
  GraduationCap,
  Phone,
  MessageCircle,
  Edit2,
  Printer,
  MoreVertical,
  ArrowRight
} from "lucide-react";
import { formatWhatsAppUrl } from "../../../utils";
import { useNavigate } from "react-router-dom";

interface StudentHeaderProps {
  student: Student;
  stats: StudentStats;
  onEdit: () => void;
}

export const StudentHeader: React.FC<StudentHeaderProps> = ({ student, stats, onEdit }) => {
  const navigate = useNavigate();

  return (
    <div className="bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex items-center gap-4 w-full md:w-auto">
            <button
              onClick={() => navigate(-1)}
              className="p-2 -ms-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors md:hidden print:hidden"
            >
              <ArrowRight size={20} />
            </button>

            <div className="w-14 h-14 md:w-16 md:h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-2xl md:text-3xl font-bold text-white shadow-lg shadow-blue-900/20 shrink-0">
              {student.name.charAt(0)}
            </div>

            <div>
              <h1 className="text-xl md:text-2xl font-bold text-slate-900 leading-tight">
                {student.name}
              </h1>
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 md:gap-3 mt-1 text-sm text-slate-500 font-medium">
                <span className="flex items-center gap-1.5">
                  <GraduationCap size={16} className="text-slate-400" />
                  {student.grade}
                </span>
                <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
                <span className="text-emerald-600 font-bold bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100 text-xs sm:text-sm">
                  {stats.groupName}
                </span>
              </div>
            </div>
          </div>

          {/* Mobile Stats Strip */}
          <div className="flex md:hidden items-center gap-3 w-full mt-2 mb-1">
            <div className="flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2 bg-slate-50 rounded-lg border border-slate-100">
              <span className="text-xs text-slate-500 font-bold">الرصيد</span>
              <span className={`font-bold text-sm ${stats.balance > 0 ? "text-red-500" : "text-emerald-500"}`}>
                {stats.balance > 0 ? `-${stats.balance}` : "0"} <span className="text-[10px] text-slate-400">ج.م</span>
              </span>
            </div>
            <div className="flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2 bg-slate-50 rounded-lg border border-slate-100">
              <span className="text-xs text-slate-500 font-bold">الحضور</span>
              <span className={`font-bold text-sm ${stats.attendanceRate < 70 ? "text-red-500" : "text-emerald-500"}`}>
                {stats.attendanceRate}%
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full md:w-auto justify-end">
            <div className="hidden md:flex items-center gap-4 me-4 border-e border-slate-200 pe-4">
              <div className="text-end">
                <p className="text-xs text-slate-500 font-bold mb-0.5">الرصيد</p>
                <p className={`font-bold text-lg ${stats.balance > 0 ? "text-red-500" : "text-emerald-500"}`}>
                  {stats.balance > 0 ? `-${stats.balance}` : "0"} <span className="text-xs text-slate-400">ج.م</span>
                </p>
              </div>
              <div className="text-end">
                <p className="text-xs text-slate-500 font-bold mb-0.5">الحضور</p>
                <p className={`font-bold text-lg ${stats.attendanceRate < 70 ? "text-red-500" : "text-emerald-500"}`}>
                  {stats.attendanceRate}%
                </p>
              </div>
            </div>

            <div className="flex gap-2 w-full md:w-auto print:hidden">
              <a
                href={formatWhatsAppUrl(student.phone) || "#"}
                target="_blank"
                className="p-2.5 min-w-[44px] min-h-[44px] flex items-center justify-center bg-slate-100 text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-colors border border-slate-200"
                title="واتساب الطالب"
              >
                <MessageCircle size={20} strokeWidth={2} />
              </a>
              <a
                href={`tel:${student.phone}`}
                className="p-2.5 min-w-[44px] min-h-[44px] flex items-center justify-center bg-slate-100 text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-colors border border-slate-200"
                title="اتصال"
              >
                <Phone size={20} strokeWidth={2} />
              </a>
              <button
                onClick={onEdit}
                className="p-2.5 min-w-[44px] min-h-[44px] flex items-center justify-center bg-slate-100 text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-colors border border-slate-200"
                title="تعديل البيانات"
              >
                <Edit2 size={20} strokeWidth={2} />
              </button>
              <button
                onClick={() => window.print()}
                className="p-2.5 bg-blue-600 text-white hover:bg-blue-700 rounded-xl transition-colors shadow-sm shadow-blue-600/20 flex items-center gap-2 font-bold px-4"
              >
                <Printer size={20} strokeWidth={2} />
                <span className="hidden sm:inline">طباعة التقرير</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
