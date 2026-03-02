import React from "react";
import { useStore } from "../../store";
import { useUiStore } from "../../uiStore";
import { Subscription } from "../../types";
import { generateId, toISODate, parseISODate } from "../../utils";
import { Banknote } from "lucide-react";
import { Modal } from "../ui/Modal";
import { StudentSelector } from "../ui/StudentSelector";

interface SubscriptionModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingSub: Subscription | null;
  renewDefaults: {
    studentId: string;
    amount: number;
    startDate: string;
    endDate: string;
  } | null;
}

export const SubscriptionModal: React.FC<SubscriptionModalProps> = ({
  isOpen,
  onClose,
  editingSub,
  renewDefaults,
}) => {
  const { subscriptions, addSubscription, updateSubscription } = useStore();
  const { addToast } = useUiStore();

  const handleSubSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const startStr = formData.get("startDate") as string;
    const endStr = formData.get("endDate") as string;
    const studentId = formData.get("studentId") as string;
    const newStart = parseISODate(startStr);
    const newEnd = parseISODate(endStr);

    if (newStart > newEnd) {
      addToast("تاريخ الانتهاء لا يمكن أن يكون قبل تاريخ البدء", "error");
      return;
    }

    const overlaps = subscriptions.filter((s) => {
      if ((editingSub && s.id === editingSub.id) || !s.isActive) return false;
      if (s.studentId !== studentId) return false;
      const sStart = parseISODate(s.startDate);
      const sEnd = parseISODate(s.endDate);
      return newStart <= sEnd && newEnd >= sStart;
    });

    if (overlaps.length > 0) {
      addToast(
        "خطأ: يوجد اشتراك نشط آخر لهذا الطالب في نفس الفترة الزمنية",
        "error",
      );
      return;
    }

    if (editingSub) {
      updateSubscription({
        ...editingSub,
        studentId: studentId,
        startDate: startStr,
        endDate: endStr,
        totalAmount: Number(formData.get("amount")),
      });
      addToast("تم تحديث الاشتراك بنجاح", "success");
    } else {
      addSubscription({
        id: generateId(),
        studentId: studentId,
        startDate: startStr,
        endDate: endStr,
        totalAmount: Number(formData.get("amount")),
        paidAmount: 0,
        isActive: true,
        logs: [
          {
            id: generateId(),
            date: new Date().toISOString(),
            action: renewDefaults ? "renew" : "create",
            details: renewDefaults ? "تجديد اشتراك سابق" : "إنشاء اشتراك جديد",
          },
        ],
      });
      addToast(
        renewDefaults ? "تم تجديد الاشتراك بنجاح" : "تم إنشاء الاشتراك بنجاح",
        "success",
      );
    }
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        renewDefaults
          ? "تجديد اشتراك"
          : editingSub
            ? "تعديل اشتراك"
            : "اشتراك جديد"
      }
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="flex-1 px-4 py-3.5 bg-white border border-slate-200 text-slate-700 font-bold rounded-xl hover:bg-slate-50 hover:text-slate-900 transition-colors"
          >
            إلغاء
          </button>
          <button
            type="submit"
            form="subForm"
            className="flex-[2] px-4 py-3.5 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 shadow-md hover:shadow-lg transition-all"
          >
            {renewDefaults ? "تجديد" : "حفظ"}
          </button>
        </>
      }
    >
      <form id="subForm" onSubmit={handleSubSubmit} className="space-y-5">
        <StudentSelector
          name="studentId"
          required
          defaultValue={renewDefaults?.studentId || editingSub?.studentId || ""}
          disabled={!!editingSub || !!renewDefaults}
          label="الطالب"
        />

        <div className="space-y-2">
          <label className="block text-sm font-bold text-slate-900">
            قيمة الاشتراك
          </label>
          <div className="relative">
            <Banknote
              className="absolute start-4 top-1/2 -translate-y-1/2 text-slate-400"
              size={20}
              strokeWidth={2}
            />
            <input
              name="amount"
              required
              type="number"
              min="0"
              defaultValue={renewDefaults?.amount || editingSub?.totalAmount}
              className="w-full ps-12 pe-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none font-bold text-slate-900 transition-all"
              placeholder="0.00"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="block text-sm font-bold text-slate-900">
              تاريخ البدء
            </label>
            <input
              name="startDate"
              required
              type="date"
              defaultValue={
                renewDefaults?.startDate ||
                editingSub?.startDate ||
                toISODate(new Date())
              }
              className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none font-mono text-sm font-bold text-slate-900 transition-all"
            />
          </div>
          <div className="space-y-2">
            <label className="block text-sm font-bold text-slate-900">
              تاريخ الانتهاء
            </label>
            <input
              name="endDate"
              required
              type="date"
              defaultValue={renewDefaults?.endDate || editingSub?.endDate}
              className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none font-mono text-sm font-bold text-slate-900 transition-all"
            />
          </div>
        </div>
      </form>
    </Modal>
  );
};
