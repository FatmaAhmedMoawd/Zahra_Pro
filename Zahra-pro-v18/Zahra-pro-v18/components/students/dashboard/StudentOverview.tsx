import React from "react";
import { Student, StudentStats } from "../../../types";
import {
  User,
  Phone,
  MessageCircle,
  Clock,
  Calendar,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Activity,
  Wallet,
  ScrollText
} from "lucide-react";
import { formatWhatsAppUrl } from "../../../utils";

interface StudentOverviewProps {
  student: Student;
  stats: StudentStats;
  nextSession: { date: string; time: string } | null;
  recentActivity: { type: string; date: string; title: string; details: string }[];
}

export const StudentOverview: React.FC<StudentOverviewProps> = ({ student, stats, nextSession, recentActivity = [] }) => {
  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'payment': return <Wallet size={16} className="text-emerald-600" />;
      case 'exam': return <ScrollText size={16} className="text-blue-600" />;
      case 'attendance': return <CheckCircle2 size={16} className="text-slate-600" />;
      default: return <Activity size={16} className="text-slate-600" />;
    }
  };

  const getActivityColor = (type: string) => {
    switch (type) {
      case 'payment': return 'bg-emerald-50 border-emerald-100';
      case 'exam': return 'bg-blue-50 border-blue-100';
      case 'attendance': return 'bg-slate-50 border-slate-100';
      default: return 'bg-slate-50 border-slate-100';
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
      {/* Left Column: Quick Stats & Alerts */}
      <div className="space-y-6">
        <div className="bg-white rounded-2xl p-4 sm:p-6 shadow-sm border border-slate-200">
          <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
            <AlertTriangle className="text-amber-500" size={20} />
            تنبيهات هامة
          </h3>
          <div className="space-y-3">
            {stats.balance > 0 && (
              <div className="flex items-start gap-3 p-3 bg-red-50 text-red-700 rounded-xl border border-red-100">
                <AlertTriangle size={18} className="shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-sm">مستحقات مالية</p>
                  <p className="text-xs mt-1 opacity-80">يوجد رصيد مستحق بقيمة {stats.balance} ج.م</p>
                </div>
              </div>
            )}
            {stats.attendanceRate < 70 && (
              <div className="flex items-start gap-3 p-3 bg-amber-50 text-amber-700 rounded-xl border border-amber-100">
                <Clock size={18} className="shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-sm">انخفاض نسبة الحضور</p>
                  <p className="text-xs mt-1 opacity-80">نسبة الحضور {stats.attendanceRate}% أقل من الحد المسموح</p>
                </div>
              </div>
            )}
            {stats.balance <= 0 && stats.attendanceRate >= 70 && (
              <div className="flex items-center gap-3 p-4 bg-emerald-50 text-emerald-700 rounded-xl border border-emerald-100">
                <CheckCircle2 size={20} className="shrink-0" />
                <p className="font-bold text-sm">حالة الطالب ممتازة</p>
              </div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 sm:p-6 shadow-sm border border-slate-200">
          <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
            <Calendar className="text-blue-500" size={20} />
            الحصة القادمة
          </h3>
          {nextSession ? (
            <div className="text-center py-4">
              <p className="text-3xl font-bold text-slate-900 mb-1">
                {new Date(nextSession.date).toLocaleDateString('ar-EG', { weekday: 'long' })}
              </p>
              <p className="text-slate-500 font-medium">
                {new Date(nextSession.date).toLocaleDateString('ar-EG', { day: 'numeric', month: 'long' })}
              </p>
              <div className="mt-4 inline-flex items-center gap-2 px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-sm font-bold">
                <Clock size={14} />
                {nextSession.time || "الموعد المعتاد"}
              </div>
            </div>
          ) : (
            <div className="text-center py-8 text-slate-400">
              <Calendar size={32} className="mx-auto mb-2 opacity-50" />
              <p className="text-sm">لا توجد حصص قادمة مجدولة</p>
            </div>
          )}
        </div>
      </div>

      {/* Middle Column: Personal Info */}
      <div className="lg:col-span-2 space-y-4 sm:space-y-6">
        <div className="bg-white rounded-2xl p-4 sm:p-6 shadow-sm border border-slate-200">
          <h3 className="text-lg font-bold text-slate-900 mb-5 flex items-center gap-2">
            <User className="text-slate-500" size={20} />
            البيانات الشخصية
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
              <p className="text-xs text-slate-500 font-bold mb-1">رقم الطالب</p>
              <div className="flex justify-between items-center">
                <p className="font-mono text-lg font-bold text-slate-900" dir="ltr">{student.phone}</p>
                <div className="flex gap-2">
                  <a href={`tel:${student.phone}`} className="p-2.5 min-w-[44px] min-h-[44px] flex items-center justify-center bg-white text-slate-600 rounded-lg shadow-sm border border-slate-200 hover:text-blue-600 transition-colors"><Phone size={16} /></a>
                  <a href={formatWhatsAppUrl(student.phone) || "#"} target="_blank" className="p-2.5 min-w-[44px] min-h-[44px] flex items-center justify-center bg-white text-slate-600 rounded-lg shadow-sm border border-slate-200 hover:text-emerald-600 transition-colors"><MessageCircle size={16} /></a>
                </div>
              </div>
            </div>

            <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
              <p className="text-xs text-slate-500 font-bold mb-1">رقم ولي الأمر</p>
              <div className="flex justify-between items-center">
                <p className="font-mono text-lg font-bold text-slate-900" dir="ltr">{student.parentPhone}</p>
                <div className="flex gap-2">
                  <a href={`tel:${student.parentPhone}`} className="p-2.5 min-w-[44px] min-h-[44px] flex items-center justify-center bg-white text-slate-600 rounded-lg shadow-sm border border-slate-200 hover:text-blue-600 transition-colors"><Phone size={16} /></a>
                  <a href={formatWhatsAppUrl(student.parentPhone) || "#"} target="_blank" className="p-2.5 min-w-[44px] min-h-[44px] flex items-center justify-center bg-white text-slate-600 rounded-lg shadow-sm border border-slate-200 hover:text-emerald-600 transition-colors"><MessageCircle size={16} /></a>
                </div>
              </div>
            </div>

            <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 sm:col-span-2">
              <p className="text-xs text-slate-500 font-bold mb-2">ملاحظات</p>
              <p className="text-slate-700 text-sm leading-relaxed whitespace-pre-wrap">
                {student.notes || "لا توجد ملاحظات مسجلة."}
              </p>
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-2xl p-4 sm:p-6 shadow-sm border border-slate-200">
          <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
            <Activity className="text-slate-500" size={20} />
            سجل النشاط
          </h3>
          {recentActivity.length > 0 ? (
            <div className="space-y-3">
              {recentActivity.map((activity, index) => (
                <div key={index} className={`flex items-center gap-3 p-3 rounded-xl border ${getActivityColor(activity.type)}`}>
                  <div className="p-2 bg-white rounded-lg shadow-sm">
                    {getActivityIcon(activity.type)}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-bold text-slate-900">{activity.title}</p>
                    <p className="text-xs text-slate-500">{activity.details}</p>
                  </div>
                  <div className="text-xs font-medium text-slate-400 bg-white px-2 py-1 rounded-md shadow-sm shrink-0">
                    {new Date(activity.date).toLocaleDateString('ar-EG')}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-slate-400 bg-slate-50 rounded-xl border border-slate-100 border-dashed">
              <Activity size={32} className="mx-auto mb-2 opacity-50" />
              <p className="text-sm">لا يوجد نشاط حديث</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
