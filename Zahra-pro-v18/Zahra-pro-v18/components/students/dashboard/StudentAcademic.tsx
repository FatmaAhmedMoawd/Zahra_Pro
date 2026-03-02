import React from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { ExamResultListItem } from "../../ui/ExamResultListItem";
import { AttendanceListItem } from "../../ui/AttendanceListItem";
import { ExamResult, Exam, AttendanceRecord, Session } from "../../../types";

interface StudentAcademicProps {
  exams: (ExamResult & { exam?: Exam })[];
  attendance: AttendanceRecord[];
  chartData: { name: string; date: string; score: number }[];
  getSessionForDate: (date: string) => Session | undefined;
}

export const StudentAcademic: React.FC<StudentAcademicProps> = ({
  exams,
  attendance,
  chartData,
  getSessionForDate
}) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
      {/* Grades Section */}
      <div className="space-y-6">
        <div className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="text-lg font-bold text-slate-900 mb-6">تحليل الأداء</h3>
          <div className="h-48 sm:h-64 w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis
                  dataKey="date"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 10, fill: "#64748b" }}
                  tickFormatter={(val) => String(val).split("-").slice(1).join("/")}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 10, fill: "#64748b" }}
                  domain={[0, 100]}
                />
                <Tooltip
                  contentStyle={{ borderRadius: "12px", border: "1px solid #e2e8f0" }}
                />
                <Area
                  type="monotone"
                  dataKey="score"
                  stroke="#2563eb"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#colorScore)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-slate-100 bg-slate-50/50">
            <h3 className="font-bold text-slate-900">سجل الامتحانات</h3>
          </div>
          <div className="divide-y divide-slate-100 max-h-[300px] sm:max-h-[400px] overflow-y-auto">
            {exams.map((record) => (
              <ExamResultListItem key={record.id} record={record} />
            ))}
            {exams.length === 0 && (
              <p className="p-8 text-center text-slate-500">لا توجد درجات مسجلة</p>
            )}
          </div>
        </div>
      </div>

      {/* Attendance Section */}
      <div className="space-y-6">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden h-full flex flex-col">
          <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
            <h3 className="font-bold text-slate-900">سجل الحضور</h3>
            <span className="text-xs font-bold bg-blue-100 text-blue-700 px-2 py-1 rounded-md">
              {attendance.length} حصة
            </span>
          </div>
          <div className="divide-y divide-slate-100 flex-1 overflow-y-auto max-h-[400px] sm:max-h-[600px]">
            {attendance.map((record) => {
              const session = getSessionForDate(record.date);
              return (
                <AttendanceListItem
                  key={record.id}
                  record={record}
                  session={session}
                  detailedDate={true}
                />
              );
            })}
            {attendance.length === 0 && (
              <p className="p-8 text-center text-slate-500">لا توجد سجلات حضور</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
