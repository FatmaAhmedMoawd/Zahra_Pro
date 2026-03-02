import React, { useState } from "react";
import { useStore } from "../../store";
import { useUiStore } from "../../uiStore";
import { Payment } from "../../types";
import { generateId, toISODate, resizeAndCompressImage } from "../../utils";
import {
  Banknote,
  Smartphone,
  Building,
  UploadCloud,
  Loader2,
} from "lucide-react";
import { Modal } from "../ui/Modal";

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedSubId: string | null;
}

export const PaymentModal: React.FC<PaymentModalProps> = ({
  isOpen,
  onClose,
  selectedSubId,
}) => {
  const { addPayment } = useStore();
  const { addToast } = useUiStore();
  const [isProcessing, setIsProcessing] = useState(false);
  const [selectedFileName, setSelectedFileName] = useState<string>("");

  const handlePaySubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedSubId) return;
    setIsProcessing(true);
    const formData = new FormData(e.currentTarget);
    const file = formData.get("proof") as File;

    let proofUrl: string | undefined = undefined;
    if (file && file.size > 0) {
      try {
        proofUrl = await resizeAndCompressImage(file);
      } catch (error) {
        console.error("Compression failed", error);
        addToast("فشل ضغط الصورة، سيتم حفظها بالجودة الأصلية", "warning");
      }
    }
    try {
      addPayment({
        id: generateId(),
        subscriptionId: selectedSubId,
        amount: Number(formData.get("amount")),
        date: toISODate(new Date()),
        method: formData.get("method") as Payment["method"],
        proofUrl,
      });
      addToast("تم تسجيل الدفعة المالية بنجاح", "success");
      onClose();
      setSelectedFileName("");
    } catch (e) {
      addToast("حدث خطأ أثناء الحفظ", "error");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="تسجيل دفعة جديدة"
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
            form="payForm"
            disabled={isProcessing}
            className="flex-[2] px-4 py-3.5 bg-emerald-600 text-white font-bold rounded-xl hover:bg-emerald-700 shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2"
          >
            {isProcessing ? (
              <Loader2 className="animate-spin" size={20} />
            ) : (
              "تسجيل الدفع"
            )}
          </button>
        </>
      }
    >
      <form id="payForm" onSubmit={handlePaySubmit} className="space-y-6">
        <div className="space-y-2">
          <label className="block text-sm font-bold text-slate-900">
            المبلغ المدفوع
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
              min="1"
              placeholder="0.00"
              autoFocus
              className="w-full ps-12 pe-4 py-4 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 outline-none transition-all font-bold text-lg text-slate-900"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-bold text-slate-900">
            طريقة الدفع
          </label>
          <div className="grid grid-cols-3 gap-3">
            <label className="cursor-pointer">
              <input
                type="radio"
                name="method"
                value="Cash"
                defaultChecked
                className="peer hidden"
              />
              <div className="flex flex-col items-center gap-2 p-4 rounded-xl border border-slate-200 bg-white peer-checked:border-emerald-500 peer-checked:bg-emerald-50 peer-checked:text-emerald-700 transition-all text-sm font-bold text-slate-700 hover:bg-slate-50 shadow-sm">
                <Banknote size={24} strokeWidth={1.5} />
                نقدي
              </div>
            </label>
            <label className="cursor-pointer">
              <input
                type="radio"
                name="method"
                value="VodafoneCash"
                className="peer hidden"
              />
              <div className="flex flex-col items-center gap-2 p-4 rounded-xl border border-slate-200 bg-white peer-checked:border-red-500 peer-checked:bg-red-50 peer-checked:text-red-700 transition-all text-sm font-bold text-slate-700 hover:bg-slate-50 shadow-sm">
                <Smartphone size={24} strokeWidth={1.5} />
                فودافون
              </div>
            </label>
            <label className="cursor-pointer">
              <input
                type="radio"
                name="method"
                value="InstaPay"
                className="peer hidden"
              />
              <div className="flex flex-col items-center gap-2 p-4 rounded-xl border border-slate-200 bg-white peer-checked:border-purple-500 peer-checked:bg-purple-50 peer-checked:text-purple-700 transition-all text-sm font-bold text-slate-700 hover:bg-slate-50 shadow-sm">
                <Building size={24} strokeWidth={1.5} />
                InstaPay
              </div>
            </label>
          </div>
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-bold text-slate-900">
            صورة الإيصال (اختياري)
          </label>
          <div className="relative">
            <input
              type="file"
              name="proof"
              id="proof"
              accept="image/*"
              className="peer hidden"
              onChange={(e) =>
                setSelectedFileName(e.target.files?.[0]?.name || "")
              }
            />
            <label
              htmlFor="proof"
              className="flex items-center justify-between w-full px-4 py-4 bg-slate-50 border border-slate-200 border-dashed rounded-xl cursor-pointer hover:bg-blue-50 hover:border-blue-300 transition-all group"
            >
              <span className="text-sm text-slate-600 group-hover:text-blue-700 font-medium truncate max-w-[200px]">
                {selectedFileName || "اضغط لرفع صورة..."}
              </span>
              <UploadCloud
                className="text-slate-400 group-hover:text-blue-600"
                size={22}
                strokeWidth={1.5}
              />
            </label>
          </div>
        </div>
      </form>
    </Modal>
  );
};
