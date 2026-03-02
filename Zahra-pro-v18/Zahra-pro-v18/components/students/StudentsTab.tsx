import React from "react";
import { Student, Group } from "../../types";
import { Edit2, Trash2, Phone, BookOpen, User } from "lucide-react";
import { EmptyState } from "../ui/EmptyState";

interface StudentsTabProps {
  filteredStudents: Student[];
  groups: Group[];
  openStudentModal: (student: Student) => void;
  handleDeleteStudent: (student: Student) => void;
  openStudentProfile: (studentId: string) => void;
}

export const StudentsTab: React.FC<StudentsTabProps> = ({
  filteredStudents,
  groups,
  openStudentModal,
  handleDeleteStudent,
  openStudentProfile,
}) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 animate-in fade-in slide-in-from-bottom-4 duration-300">
      {filteredStudents.map((student) => {
        const studentGroup = groups.find((g) => g.id === student.groupId);
        return (
          <div
            key={student.id}
            onClick={() => openStudentProfile(student.id)}
            className="bg-white p-5 rounded-3xl shadow-sm border border-slate-200 hover:shadow-md hover:border-blue-300 transition-all group cursor-pointer relative flex flex-col h-full"
          >
            <div className="flex justify-between items-start mb-5">
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-xl shrink-0 border border-blue-100 shadow-sm">
                  {student.name.charAt(0)}
                </div>
                <div>
                  <h3 className="font-bold text-lg text-slate-900 leading-tight group-hover:text-blue-600 transition-colors line-clamp-1">
                    {student.name}
                  </h3>
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    <span className="text-[11px] font-bold bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded-md border border-slate-200">
                      {student.grade}
                    </span>
                    {studentGroup && (
                      <span className="text-[11px] font-bold bg-violet-50 text-violet-700 px-2.5 py-0.5 rounded-md border border-violet-100 line-clamp-1 max-w-[120px]">
                        {studentGroup.name}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
                <button
                  onClick={() => openStudentModal(student)}
                  className="text-slate-400 hover:text-blue-600 hover:bg-blue-50 p-2.5 rounded-xl transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center"
                >
                  <Edit2 size={18} strokeWidth={2} />
                </button>
                <button
                  onClick={() => handleDeleteStudent(student)}
                  className="text-slate-400 hover:text-red-600 hover:bg-red-50 p-2.5 rounded-xl transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center"
                >
                  <Trash2 size={18} strokeWidth={2} />
                </button>
              </div>
            </div>

            <div className="space-y-3 pt-4 border-t border-slate-100 mt-auto">
              <div className="flex items-center gap-3 text-sm text-slate-600">
                <div className="bg-slate-50 p-1.5 rounded-lg">
                  <BookOpen
                    size={16}
                    className="text-slate-400"
                    strokeWidth={2}
                  />
                </div>
                <span className="font-medium">{student.subject}</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-slate-600">
                <div className="bg-slate-50 p-1.5 rounded-lg">
                  <Phone size={16} className="text-slate-400" strokeWidth={2} />
                </div>
                <span
                  dir="ltr"
                  className="font-mono text-slate-900 font-medium"
                >
                  {student.phone}
                </span>
              </div>
            </div>
          </div>
        );
      })}
      {filteredStudents.length === 0 && (
        <div className="col-span-full">
          <EmptyState icon={User} message="لا يوجد طلاب مطابقين" />
        </div>
      )}
    </div>
  );
};
