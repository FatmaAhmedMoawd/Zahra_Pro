import React from "react";
import {
  UserPlus,
  Calendar,
  AlertTriangle,
  TrendingUp,
  LucideIcon,
} from "lucide-react";

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  color: {
    bg: string;
    iconText: string;
    text?: string;
  };
  subtext?: string;
}

const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  icon: Icon,
  color,
  subtext,
}) => (
  // PREVENTIVE COMMENT: Use responsive padding (p-4 sm:p-6) and text sizing (text-2xl sm:text-3xl) to avoid text overflow on mobile viewports.
  <div className="bg-white p-4 sm:p-6 rounded-[2rem] shadow-sm border border-slate-200 flex items-center justify-between transition-all hover:-translate-y-1 hover:shadow-md group">
    <div className="flex-1 min-w-0">
      <p className="text-slate-500 text-sm mb-2 font-bold truncate">{title}</p>
      <h3
        className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight truncate"
        dir="ltr"
      >
        {value}
      </h3>
      {subtext && (
        <p
          className={`text-xs mt-2.5 font-bold ${color.text || "text-slate-500"} truncate`}
        >
          {subtext}
        </p>
      )}
    </div>
    <div
      className={`p-4 rounded-2xl ${color.bg} ${color.iconText} shrink-0 ms-4 shadow-sm ring-1 ring-inset ring-black/5 group-hover:scale-110 transition-transform`}
    >
      <Icon size={28} strokeWidth={1.5} />
    </div>
  </div>
);

interface StatsGridProps {
  activeStudents: number;
  todayGroupsCount: number;
  studentsAtRiskCount: number;
  attendanceRate: number;
}

export const StatsGrid: React.FC<StatsGridProps> = ({
  activeStudents,
  todayGroupsCount,
  studentsAtRiskCount,
  attendanceRate,
}) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
      <StatCard
        title="الطلاب النشطين"
        value={activeStudents}
        icon={UserPlus}
        color={{ bg: "bg-blue-50", iconText: "text-blue-700" }}
      />
      <StatCard
        title="حصص اليوم"
        value={todayGroupsCount}
        icon={Calendar}
        color={{ bg: "bg-indigo-50", iconText: "text-indigo-700" }}
      />
      <StatCard
        title="طلاب يحتاجون متابعة"
        value={studentsAtRiskCount}
        icon={AlertTriangle}
        color={{ bg: "bg-red-50", iconText: "text-red-700" }}
        subtext="بسبب الغياب أو المستحقات"
      />
      <StatCard
        title="نسبة الحضور العامة"
        value={`${attendanceRate}%`}
        icon={TrendingUp}
        color={{ bg: "bg-emerald-50", iconText: "text-emerald-700" }}
        subtext="المتوسط العام"
      />
    </div>
  );
};
