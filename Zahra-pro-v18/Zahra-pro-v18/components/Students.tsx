import React, { useState, useMemo, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useStore } from "../store";
import { useUiStore } from "../uiStore";
import { Student } from "../types";
import { normalizeText } from "../utils";
import { Plus, User } from "lucide-react";
import { SearchInput } from "./ui/SearchInput";
import { StudentFormModal } from "./students/StudentFormModal";
import { StudentsTab } from "./students/StudentsTab";
import { GradeSelector } from "./ui/GradeSelector";

export const Students: React.FC = () => {
  const navigate = useNavigate();
  const { students, groups, deleteStudent } = useStore();
  const { addToast, openConfirm, tempState, setTempState } =
    useUiStore();

  const [searchTerm, setSearchTerm] = useState("");
  const [filterGrade, setFilterGrade] = useState<string>("all");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);



  const filteredStudents = useMemo(() => {
    const term = normalizeText(searchTerm);
    return students.filter((student) => {
      const name = normalizeText(student.name);
      const phone = student.phone;
      const matchesSearch = name.includes(term) || phone.includes(term);
      const matchesGrade =
        filterGrade === "all" || student.grade === filterGrade;
      return matchesSearch && matchesGrade;
    });
  }, [students, searchTerm, filterGrade]);

  const groupCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    students.forEach((s) => {
      if (s.groupId) {
        counts[s.groupId] = (counts[s.groupId] || 0) + 1;
      }
    });
    return counts;
  }, [students]);

  const handleDeleteStudent = (student: Student) => {
    openConfirm({
      title: "حذف الطالب",
      message: `هل أنت متأكد من حذف الطالب "${student.name}"؟ سيتم حذف جميع اشتراكات وسجلات هذا الطالب نهائياً.`,
      variant: "danger",
      onConfirm: () => {
        deleteStudent(student.id);
        addToast("تم حذف الطالب وسجلاته بنجاح", "success");
      },
    });
  };

  const openStudentModal = (student?: Student) => {
    setEditingStudent(student || null);
    setIsModalOpen(true);
  };

  const closeStudentModal = () => {
    setEditingStudent(null);
    setIsModalOpen(false);
  };

  useEffect(() => {
    if (tempState.action === "create") {
      openStudentModal();
      setTempState({ action: undefined });
    }
  }, [tempState, setTempState]);

  const handleStudentProfile = (studentId: string) => {
    navigate(`/students/${studentId}`);
  };

  const actions = (
    <button
      onClick={() => openStudentModal()}
      className="w-full md:w-auto bg-blue-600 text-white px-6 py-3 rounded-xl flex items-center justify-center gap-2 hover:bg-blue-700 transition-all shadow-md hover:shadow-lg active:scale-95 font-bold text-sm min-h-[48px]"
    >
      <Plus size={20} strokeWidth={2} />
      طالب جديد
    </button>
  );

  return (
    <div className="space-y-6 md:space-y-8 animate-in fade-in duration-500">
      {/* PREVENTIVE COMMENT: Always use flex-col on mobile and sm:flex-row to prevent title/action overlap. */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
          <User className="text-blue-600" size={24} />
          سجل الطلاب
        </h2>
        {actions}
      </div>

      <div className="bg-white p-2.5 rounded-3xl shadow-sm border border-slate-200 flex flex-col gap-3">
        <div className="flex flex-col md:flex-row gap-3 p-1.5">
          <div className="flex-1">
            <SearchInput
              placeholder="بحث بالاسم أو رقم الهاتف..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              containerClassName="h-full"
              className="h-full"
            />
          </div>
          <GradeSelector
            value={filterGrade}
            onValueChange={setFilterGrade}
            includeAllOption={true}
            className="md:w-64"
          />
        </div>
      </div>

      <StudentsTab
        filteredStudents={filteredStudents}
        groups={groups}
        openStudentModal={openStudentModal}
        handleDeleteStudent={handleDeleteStudent}
        openStudentProfile={handleStudentProfile}
      />

      <StudentFormModal
        isOpen={isModalOpen}
        onClose={closeStudentModal}
        editingStudent={editingStudent}
        groups={groups}
        groupCounts={groupCounts}
      />
    </div>
  );
};
