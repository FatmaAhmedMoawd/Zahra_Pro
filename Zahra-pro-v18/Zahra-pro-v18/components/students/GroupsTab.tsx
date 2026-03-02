import React from "react";
import { Group } from "../../types";
import {
  Edit2,
  Trash2,
  Users,
  BookOpen,
  MapPin,
  Calendar,
  Clock,
} from "lucide-react";
import { EmptyState } from "../ui/EmptyState";
import { formatTime } from "../../utils";

interface GroupsTabProps {
  filteredGroups: Group[];
  groupCounts: Record<string, number>;
  openGroupModal: (group: Group) => void;
  handleDeleteGroup: (group: Group) => void;
}

export const GroupsTab: React.FC<GroupsTabProps> = ({
  filteredGroups,
  groupCounts,
  openGroupModal,
  handleDeleteGroup,
}) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 animate-in fade-in slide-in-from-bottom-4 duration-300">
      {filteredGroups.map((group) => {
        const studentCount = groupCounts[group.id] || 0;
        const maxStudents = group.maxStudents || 0;
        const occupancy =
          maxStudents > 0 ? (studentCount / maxStudents) * 100 : 0;
        const isFull = maxStudents > 0 && studentCount >= maxStudents;
        const isNearFull = maxStudents > 0 && studentCount >= maxStudents * 0.8;

        return (
          <div
            key={group.id}
            className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 hover:shadow-md hover:border-violet-300 transition-all group relative"
          >
            <div className="flex justify-between items-start mb-5">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-violet-50 text-violet-600 flex items-center justify-center border border-violet-100 shadow-sm">
                  <Users size={26} strokeWidth={1.5} />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-slate-900 leading-tight group-hover:text-violet-700 transition-colors">
                    {group.name}
                  </h3>
                  <span className="text-xs font-bold text-slate-500 mt-1 block">
                    {group.grade}
                  </span>
                </div>
              </div>
              <div className="flex gap-1">
                <button
                  onClick={() => openGroupModal(group)}
                  aria-label="تعديل المجموعة"
                  className="text-slate-400 hover:text-blue-600 p-3 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl hover:bg-blue-50 transition-colors"
                >
                  <Edit2 size={18} strokeWidth={2} />
                </button>
                <button
                  onClick={() => handleDeleteGroup(group)}
                  aria-label="حذف المجموعة"
                  className="text-slate-400 hover:text-red-600 p-3 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl hover:bg-red-50 transition-colors"
                >
                  <Trash2 size={18} strokeWidth={2} />
                </button>
              </div>
            </div>

            <div className="space-y-4 pt-4 border-t border-slate-100">
              <div className="grid grid-cols-2 gap-3">
                <div className="flex items-center gap-2.5 text-sm text-slate-600">
                  <div className="bg-slate-50 p-1.5 rounded-lg">
                    <BookOpen
                      size={16}
                      className="text-slate-400"
                      strokeWidth={2}
                    />
                  </div>
                  <span className="font-medium">{group.subject}</span>
                </div>
                {group.location && (
                  <div className="flex items-center gap-2.5 text-sm text-slate-600">
                    <div className="bg-slate-50 p-1.5 rounded-lg">
                      <MapPin
                        size={16}
                        className="text-slate-400"
                        strokeWidth={2}
                      />
                    </div>
                    <span className="font-medium truncate">
                      {group.location}
                    </span>
                  </div>
                )}
              </div>
              <div className="flex items-center gap-2.5 text-sm text-slate-600">
                <div className="bg-slate-50 p-1.5 rounded-lg">
                  <Calendar
                    size={16}
                    className="text-slate-400"
                    strokeWidth={2}
                  />
                </div>
                <span className="font-medium">{group.days}</span>
              </div>
              <div className="flex items-center gap-2.5 text-sm text-slate-600">
                <div className="bg-slate-50 p-1.5 rounded-lg">
                  <Clock size={16} className="text-slate-400" strokeWidth={2} />
                </div>
                <span className="font-mono font-medium" dir="ltr">
                  {formatTime(group.time)}
                </span>
              </div>
              <div className="mt-5 bg-slate-50 p-3 rounded-xl border border-slate-100">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-xs font-bold text-slate-600">
                    السعة ({studentCount}/{maxStudents > 0 ? maxStudents : "∞"})
                  </span>
                  {isFull && (
                    <span className="text-[10px] font-bold text-red-700 bg-red-100 px-2 py-0.5 rounded-md">
                      مكتملة
                    </span>
                  )}
                </div>
                {maxStudents > 0 && (
                  <div className="h-2.5 w-full bg-slate-200 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${isFull ? "bg-red-500" : isNearFull ? "bg-amber-400" : "bg-emerald-500"}`}
                      style={{ width: `${Math.min(100, occupancy)}%` }}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })}
      {filteredGroups.length === 0 && (
        <div className="col-span-full">
          <EmptyState icon={Users} message="لا توجد مجموعات مطابقة" />
        </div>
      )}
    </div>
  );
};
