import React from "react";
import { Calendar, Clock, MapPin, BookOpen, ChevronLeft } from "lucide-react";
import { EmptyState } from "../ui/EmptyState";
import { getArabicDayName, formatTime } from "../../utils";
import { Group, Session, Student } from "../../types";

interface GroupWithSession extends Group {
  session?: Session;
}

interface TodayScheduleProps {
  todayGroups: GroupWithSession[];
  students: Student[];
  onGroupClick: (groupId: string) => void;
  onNavigateToGroups: () => void;
}

export const TodaySchedule: React.FC<TodayScheduleProps> = ({
  todayGroups,
  students,
  onGroupClick,
  onNavigateToGroups,
}) => {
  return (
    <div className="lg:col-span-2 bg-white p-6 md:p-8 rounded-[2rem] shadow-sm border border-slate-200">
      <div className="flex justify-between items-center mb-8">
        <h3 className="text-xl font-bold text-slate-900 flex items-center gap-3">
          <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl shadow-sm border border-blue-100/50">
            <Calendar size={22} strokeWidth={2} />
          </div>
          جدول حصص اليوم
        </h3>
        <span className="text-sm font-bold text-slate-700 bg-slate-50 px-4 py-2 rounded-xl border border-slate-200 shadow-sm">
          {/* PREVENTIVE: Use getArabicDayName for consistency with filtering logic instead of toLocaleDateString */}
          {getArabicDayName(new Date())}
        </span>
      </div>

      {todayGroups.length > 0 ? (
        <div className="space-y-4">
          {todayGroups.map((group) => {
            const studentCount = students.filter(
              (s) => s.groupId === group.id,
            ).length;
            return (
              <button
                key={group.id}
                onClick={() => onGroupClick(group.id)}
                className="p-5 rounded-2xl border border-slate-100 bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between hover:bg-white hover:border-blue-200 hover:shadow-md transition-all cursor-pointer group relative overflow-hidden text-start w-full focus-visible:ring-2 focus-visible:ring-blue-500/30 focus-visible:ring-offset-2 outline-none"
              >
                <div className="absolute start-0 top-0 bottom-0 w-1.5 bg-blue-400 group-hover:bg-blue-600 transition-colors"></div>
                <div className="flex items-center gap-5">
                  <div className="w-14 h-14 rounded-2xl bg-white shadow-sm flex items-center justify-center text-blue-600 border border-slate-100 group-hover:scale-110 group-hover:shadow-blue-100 transition-all">
                    <Clock size={26} strokeWidth={1.5} />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 text-lg group-hover:text-blue-700 transition-colors">
                      {group.name}
                    </h4>
                    <div className="flex items-center gap-2.5 text-sm text-slate-500 mt-1.5">
                      <span className="font-bold bg-slate-200/50 px-2 py-0.5 rounded-md text-slate-700">
                        {group.grade}
                      </span>
                      <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
                      <span
                        className="font-mono text-slate-700 font-bold"
                        dir="ltr"
                      >
                        {formatTime(group.time)}
                      </span>
                      {group.location && (
                        <>
                          <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
                          <span className="flex items-center gap-1.5 font-medium">
                            <MapPin size={14} /> {group.location}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="mt-4 sm:mt-0 flex flex-col sm:items-end gap-2.5">
                  {group.session ? (
                    <div className="flex items-center gap-2 text-indigo-700 text-sm font-bold bg-indigo-50/80 px-3 py-1.5 rounded-lg border border-indigo-100/50">
                      <BookOpen size={16} strokeWidth={2} />
                      <span className="truncate max-w-[180px]">
                        {group.session.topic}
                      </span>
                    </div>
                  ) : (
                    <span className="text-sm text-slate-400 font-medium italic">
                      لم يتم تحديد عنوان الدرس
                    </span>
                  )}
                  <span className="text-sm text-slate-600 font-bold bg-white px-3 py-1 rounded-lg border border-slate-200 shadow-sm">
                    {studentCount} طالب
                  </span>
                </div>
                <div className="absolute top-1/2 end-5 -translate-y-1/2 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-all text-blue-600 hidden sm:block translate-x-4 group-hover:translate-x-0 group-focus-visible:translate-x-0">
                  <ChevronLeft size={24} strokeWidth={2.5} />
                </div>
              </button>
            );
          })}
        </div>
      ) : (
        <EmptyState
          icon={Calendar}
          message="لا توجد حصص مجدولة اليوم، وقت ممتع!"
          actionLabel="عرض كل المجموعات"
          onAction={onNavigateToGroups}
        />
      )}
    </div>
  );
};
