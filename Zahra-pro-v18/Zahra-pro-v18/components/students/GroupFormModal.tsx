import React, { useState, useEffect } from "react";
import { useStore } from "../../store";
import { useUiStore } from "../../uiStore";
import { GradeLevel, Subject, Group } from "../../types";
import { generateId } from "../../utils";
import { MapPin } from "lucide-react";
import { Modal } from "../ui/Modal";
import { GradeSelector } from "../ui/GradeSelector";

interface GroupFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingGroup: Group | null;
}

const WEEK_DAYS = [
  "السبت",
  "الأحد",
  "الاثنين",
  "الثلاثاء",
  "الأربعاء",
  "الخميس",
  "الجمعة",
];

export const GroupFormModal: React.FC<GroupFormModalProps> = ({
  isOpen,
  onClose,
  editingGroup,
}) => {
  const { addGroup, updateGroup } = useStore();
  const { addToast } = useUiStore();
  const [selectedDays, setSelectedDays] = useState<string[]>([]);

  useEffect(() => {
    if (editingGroup?.days) {
      // Split by comma and trim whitespace to handle existing data
      const days = editingGroup.days
        .split(",")
        .map((d) => d.trim())
        .filter(Boolean);
      setSelectedDays(days);
    } else {
      setSelectedDays([]);
    }
  }, [editingGroup, isOpen]);

  const toggleDay = (day: string) => {
    setSelectedDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day],
    );
  };

  const handleGroupSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const maxStudents = formData.get("maxStudents")
      ? Number(formData.get("maxStudents"))
      : undefined;

    // Sort days according to the week order
    const sortedDays = WEEK_DAYS.filter((day) => selectedDays.includes(day));
    const daysString = sortedDays.join("، ");

    if (!daysString) {
      addToast("يرجى اختيار يوم واحد على الأقل", "error");
      return;
    }

    const groupData: Group = {
      id: editingGroup ? editingGroup.id : generateId(),
      name: formData.get("name") as string,
      grade: formData.get("grade") as GradeLevel,
      subject: formData.get("subject") as Subject,
      location: formData.get("location") as string,
      days: daysString,
      time: formData.get("time") as string,
      maxStudents: maxStudents,
    };

    if (editingGroup) {
      updateGroup(groupData);
      addToast("تم تعديل المجموعة بنجاح", "success");
    } else {
      addGroup(groupData);
      addToast("تم إنشاء المجموعة بنجاح", "success");
    }
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingGroup ? "تعديل مجموعة" : "مجموعة جديدة"}
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="flex-1 px-4 py-3 bg-white border border-gray-200 text-gray-700 font-bold rounded-xl hover:bg-gray-50"
          >
            إلغاء
          </button>
          <button
            type="submit"
            form="groupForm"
            className="flex-1 px-4 py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 shadow-lg shadow-blue-600/20"
          >
            حفظ
          </button>
        </>
      }
    >
      <form id="groupForm" onSubmit={handleGroupSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label className="block text-sm font-bold text-gray-900">
            اسم المجموعة
          </label>
          <input
            name="name"
            required
            defaultValue={editingGroup?.name}
            type="text"
            placeholder="مثال: مجموعة الأحد المميزة"
            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-blue-500 outline-none placeholder-gray-600"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <GradeSelector
              name="grade"
              defaultValue={editingGroup?.grade || GradeLevel.Prep1}
              includeAllOption={false}
              label="الصف الدراسي"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-sm font-bold text-gray-900">
              المادة
            </label>
            <select
              name="subject"
              defaultValue={editingGroup?.subject || Subject.Science}
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-blue-500 outline-none appearance-none font-bold text-gray-900"
            >
              {Object.values(Subject).map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-sm font-bold text-gray-900">
            المكان (السنتر)
          </label>
          <div className="relative">
            <MapPin
              className="absolute start-3 top-1/2 -translate-y-1/2 text-gray-500"
              size={18}
            />
            <input
              name="location"
              defaultValue={editingGroup?.location}
              type="text"
              placeholder="اسم السنتر أو القاعة..."
              className="w-full ps-10 pe-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-blue-500 outline-none placeholder-gray-600"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="block text-sm font-bold text-gray-900">
              الأيام
            </label>
            <div className="flex flex-wrap gap-2">
              {WEEK_DAYS.map((day) => {
                const isSelected = selectedDays.includes(day);
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => toggleDay(day)}
                    className={`
                      px-3 py-2 rounded-lg text-sm font-bold transition-all duration-200 border
                      ${
                        isSelected
                          ? "bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-600/20"
                          : "bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100"
                      }
                    `}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
            <input type="hidden" name="days" value={selectedDays.join("، ")} />
          </div>
          <div className="space-y-1.5">
            <label className="block text-sm font-bold text-gray-900">
              الموعد
            </label>
            <input
              name="time"
              required
              defaultValue={editingGroup?.time}
              type="time"
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-blue-500 outline-none font-bold text-gray-900"
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <label className="block text-sm font-bold text-gray-900">
            الحد الأقصى للطلاب (اختياري)
          </label>
          <input
            name="maxStudents"
            defaultValue={editingGroup?.maxStudents}
            type="number"
            min="0"
            placeholder="اتركه فارغاً لسعة مفتوحة"
            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-blue-500 outline-none placeholder-gray-600 font-bold"
          />
        </div>
      </form>
    </Modal>
  );
};
