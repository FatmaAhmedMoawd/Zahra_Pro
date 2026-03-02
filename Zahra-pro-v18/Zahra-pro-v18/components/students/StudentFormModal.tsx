import React, { useState, useEffect } from "react";
import { useStore } from "../../store";
import { useUiStore } from "../../uiStore";
import { GradeLevel, Student, Subject, Group } from "../../types";
import {
  generateId,
  toISODate,
  isValidEgyptianPhone,
  sanitizePhone,
  formatTime,
} from "../../utils";
import { User, GraduationCap, BookOpen, Save, Users } from "lucide-react";
import { Modal } from "../ui/Modal";
import { GradeSelector } from "../ui/GradeSelector";

interface StudentFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingStudent: Student | null;
  groups: Group[];
  groupCounts: Record<string, number>;
}

export const StudentFormModal: React.FC<StudentFormModalProps> = ({
  isOpen,
  onClose,
  editingStudent,
  groups,
  groupCounts,
}) => {
  const { addStudent, updateStudent } = useStore();
  const { addToast } = useUiStore();

  const [selectedGradeForForm, setSelectedGradeForForm] = useState<GradeLevel>(
    GradeLevel.Prep1,
  );
  const [selectedStudentSubject, setSelectedStudentSubject] = useState<Subject>(
    Subject.Science,
  );

  useEffect(() => {
    if (isOpen) {
      if (editingStudent) {
        setSelectedGradeForForm(editingStudent.grade);
        setSelectedStudentSubject(editingStudent.subject);
      } else {
        setSelectedGradeForForm(GradeLevel.Prep1);
        setSelectedStudentSubject(Subject.Science);
      }
    }
  }, [isOpen, editingStudent]);

  const handleStudentGroupChange = (
    e: React.ChangeEvent<HTMLSelectElement>,
  ) => {
    const gId = e.target.value;
    if (gId) {
      const grp = groups.find((g) => g.id === gId);
      if (grp) {
        setSelectedStudentSubject(grp.subject);
      }
    }
  };

  const handleStudentSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const groupIdRaw = formData.get("groupId") as string;

    const phone = sanitizePhone(formData.get("phone") as string);
    const parentPhone = sanitizePhone(formData.get("parentPhone") as string);

    if (!isValidEgyptianPhone(phone)) {
      addToast("رقم الطالب غير صحيح (يجب أن يكون 11 رقم ويبدأ بـ 01)", "error");
      return;
    }
    if (!isValidEgyptianPhone(parentPhone)) {
      addToast(
        "رقم ولي الأمر غير صحيح (يجب أن يكون 11 رقم ويبدأ بـ 01)",
        "error",
      );
      return;
    }

    const studentData: Student = {
      id: editingStudent ? editingStudent.id : generateId(),
      name: formData.get("name") as string,
      phone: phone,
      parentPhone: parentPhone,
      grade: formData.get("grade") as GradeLevel,
      subject: selectedStudentSubject,
      groupId: groupIdRaw === "" ? undefined : groupIdRaw,
      notes: formData.get("notes") as string,
      joinedAt: editingStudent
        ? editingStudent.joinedAt
        : toISODate(new Date()),
    };

    if (editingStudent) {
      updateStudent(studentData);
      addToast("تم تعديل بيانات الطالب بنجاح", "success");
    } else {
      addStudent(studentData);
      addToast("تم إضافة الطالب بنجاح", "success");
    }
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingStudent ? "تعديل بيانات طالب" : "طالب جديد"}
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="flex-1 px-6 py-3.5 bg-white border border-gray-200 text-gray-700 font-bold rounded-xl hover:bg-gray-50 transition-all"
          >
            إلغاء
          </button>
          <button
            type="submit"
            form="studentForm"
            className="flex-[2] px-6 py-3.5 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20 flex items-center justify-center gap-2"
          >
            <Save size={20} />
            حفظ
          </button>
        </>
      }
    >
      <form
        id="studentForm"
        onSubmit={handleStudentSubmit}
        className="space-y-6"
      >
        <div className="space-y-2">
          <label className="block text-sm font-bold text-gray-900">
            اسم الطالب
          </label>
          <div className="relative">
            <User
              className="absolute start-4 top-1/2 -translate-y-1/2 text-gray-500"
              size={20}
            />
            <input
              required
              name="name"
              defaultValue={editingStudent?.name}
              type="text"
              className="w-full ps-11 pe-4 py-3.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-medium placeholder-gray-600"
              placeholder="اسم الطالب رباعي"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="space-y-2">
            <label className="block text-sm font-bold text-gray-900">
              رقم الطالب
            </label>
            <input
              required
              name="phone"
              defaultValue={editingStudent?.phone}
              type="tel"
              dir="ltr"
              className="w-full px-4 py-3.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-mono font-medium placeholder-gray-600"
              placeholder="01xxxxxxxxx"
            />
          </div>
          <div className="space-y-2">
            <label className="block text-sm font-bold text-gray-900">
              رقم ولي الأمر
            </label>
            <input
              required
              name="parentPhone"
              defaultValue={editingStudent?.parentPhone}
              type="tel"
              dir="ltr"
              className="w-full px-4 py-3.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-mono font-medium placeholder-gray-600"
              placeholder="01xxxxxxxxx"
            />
          </div>
        </div>

        <div className="space-y-2">
          <GradeSelector
            name="grade"
            value={selectedGradeForForm}
            onChange={(e) =>
              setSelectedGradeForForm(e.target.value as GradeLevel)
            }
            includeAllOption={false}
            label="الصف الدراسي"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-bold text-gray-900">
            المجموعة (اختياري)
          </label>
          <div className="relative">
            <Users
              className="absolute start-4 top-1/2 -translate-y-1/2 text-gray-500"
              size={20}
            />
            <select
              name="groupId"
              defaultValue={editingStudent?.groupId || ""}
              onChange={handleStudentGroupChange}
              className="w-full ps-11 pe-4 py-3.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all appearance-none text-gray-900 font-bold"
            >
              <option value="">بدون مجموعة</option>
              {groups
                .filter((g) => g.grade === selectedGradeForForm)
                .map((g) => {
                  const studentCount = groupCounts[g.id] || 0;
                  const isFull = Boolean(g.maxStudents && studentCount >= g.maxStudents);
                  return (
                    <option
                      key={g.id}
                      value={g.id}
                      disabled={isFull && editingStudent?.groupId !== g.id}
                    >
                      {g.name} ({g.days} - {formatTime(g.time)}){" "}
                      {isFull ? "(مكتملة)" : ""}
                    </option>
                  );
                })}
            </select>
          </div>
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-bold text-gray-900">
            المادة
          </label>
          <div className="relative">
            <BookOpen
              className="absolute start-4 top-1/2 -translate-y-1/2 text-gray-500"
              size={20}
            />
            <select
              name="subject"
              value={selectedStudentSubject}
              onChange={(e) =>
                setSelectedStudentSubject(e.target.value as Subject)
              }
              className="w-full ps-11 pe-4 py-3.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all appearance-none text-gray-900 font-bold"
            >
              {Object.values(Subject).map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-bold text-gray-900">
            ملاحظات
          </label>
          <textarea
            name="notes"
            defaultValue={editingStudent?.notes}
            rows={2}
            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl outline-none resize-none placeholder-gray-600"
          ></textarea>
        </div>
      </form>
    </Modal>
  );
};
