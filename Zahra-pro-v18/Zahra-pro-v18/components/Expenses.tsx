import React, { useState, useMemo } from "react";
import { useStore } from "../store";
import { useUiStore } from "../uiStore";
import { Expense, ExpenseCategory } from "../types";
import { generateId, toISODate, parseISODate, normalizeText } from "../utils";
import {
  Plus,
  Trash2,
  TrendingDown,
  Banknote,
  Calendar,
  Tag,
  Wallet,
} from "lucide-react";
import { Modal } from "./ui/Modal";
import { EmptyState } from "./ui/EmptyState";
import { SearchInput } from "./ui/SearchInput";

export const Expenses: React.FC = () => {
  const { expenses, addExpense, deleteExpense } = useStore();
  const { addToast, openConfirm } = useUiStore();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const stats = useMemo(() => {
    const totalExpenses = expenses.reduce((acc, curr) => acc + curr.amount, 0);
    const thisMonth = new Date().getMonth();
    const monthlyExpenses = expenses
      .filter((e) => parseISODate(e.date).getMonth() === thisMonth)
      .reduce((acc, curr) => acc + curr.amount, 0);

    return { totalExpenses, monthlyExpenses };
  }, [expenses]);

  const filteredExpenses = useMemo(() => {
    const term = normalizeText(searchTerm);
    return expenses
      .filter(
        (e) =>
          normalizeText(e.title).includes(term) || e.category.includes(term),
      )
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [expenses, searchTerm]);

  const handleSubmit = (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    const expenseData: Expense = {
      id: generateId(),
      title: formData.get("title") as string,
      amount: Number(formData.get("amount")),
      date: formData.get("date") as string,
      category: formData.get("category") as ExpenseCategory,
      notes: formData.get("notes") as string,
    };

    addExpense(expenseData);
    addToast("تم إضافة المصروف بنجاح", "success");
    setIsModalOpen(false);
  };

  const handleDelete = (id: string) => {
    openConfirm({
      title: "حذف المصروف",
      message: "هل أنت متأكد من حذف هذا المصروف؟ سيؤثر ذلك على حساب الأرباح.",
      variant: "danger",
      onConfirm: () => {
        deleteExpense(id);
        addToast("تم حذف المصروف بنجاح", "success");
      },
    });
  };

  const actions = (
    <button
      onClick={() => setIsModalOpen(true)}
      className="w-full md:w-auto bg-red-600 text-white px-6 py-3 rounded-xl flex items-center justify-center gap-2 hover:bg-red-700 transition-all shadow-md hover:shadow-lg active:scale-95 font-bold text-sm min-h-[48px]"
    >
      <Plus size={20} strokeWidth={2} />
      تسجيل مصروف جديد
    </button>
  );

  return (
    <div className="space-y-6 md:space-y-8 animate-in fade-in duration-500 min-w-0 overflow-x-hidden">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <h2 className="text-xl font-bold text-slate-800">سجل المصروفات</h2>
        {actions}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6">
        <div className="bg-white p-4 sm:p-6 rounded-3xl shadow-sm border border-slate-200 flex items-center justify-between hover:border-red-200 transition-colors">
          <div>
            <p className="text-slate-500 font-medium text-sm mb-1.5">
              إجمالي المصروفات
            </p>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-red-600">
              {stats.totalExpenses.toLocaleString()}{" "}
              <span className="text-lg font-bold text-red-400">ج.م</span>
            </h3>
          </div>
          <div className="bg-red-50 p-4 rounded-2xl text-red-600 shadow-sm">
            <TrendingDown size={28} strokeWidth={2} />
          </div>
        </div>
        <div className="bg-white p-4 sm:p-6 rounded-3xl shadow-sm border border-slate-200 flex items-center justify-between hover:border-slate-300 transition-colors">
          <div>
            <p className="text-slate-500 font-medium text-sm mb-1.5">
              مصروفات هذا الشهر
            </p>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-800">
              {stats.monthlyExpenses.toLocaleString()}{" "}
              <span className="text-lg font-bold text-slate-400">ج.م</span>
            </h3>
          </div>
          <div className="bg-slate-50 p-4 rounded-2xl text-slate-600 shadow-sm border border-slate-100">
            <Calendar size={28} strokeWidth={2} />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-5 border-b border-slate-100 bg-slate-50/50">
          <SearchInput
            placeholder="بحث في المصروفات..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {/* Mobile Card View */}
        <div className="md:hidden divide-y divide-slate-100">
          {filteredExpenses.map((expense) => (
            <div key={expense.id} className="p-4 flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                <p className="font-bold text-slate-900 text-sm truncate">{expense.title}</p>
                <div className="flex flex-wrap items-center gap-2 mt-2">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-slate-100 text-slate-600 border border-slate-200">
                    <Tag size={12} strokeWidth={2} />
                    {expense.category}
                  </span>
                  <span className="font-mono text-xs text-slate-500">{expense.date}</span>
                </div>
                {expense.notes && (
                  <p className="text-xs text-slate-500 mt-1.5 truncate">{expense.notes}</p>
                )}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="font-bold text-red-600 text-sm whitespace-nowrap">
                  {expense.amount} <span className="text-xs text-red-400">ج.م</span>
                </span>
                <button
                  onClick={() => handleDelete(expense.id)}
                  aria-label="حذف المصروف"
                  className="p-2 min-w-[44px] min-h-[44px] flex items-center justify-center text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all focus-visible:ring-2 focus-visible:ring-red-500/30"
                >
                  <Trash2 size={18} strokeWidth={2} />
                </button>
              </div>
            </div>
          ))}
          {filteredExpenses.length === 0 && (
            <EmptyState icon={Wallet} message="لا توجد مصروفات مسجلة" />
          )}
        </div>

        {/* Desktop Table View */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-end">
            <thead className="bg-slate-50/80 text-slate-600 text-xs font-bold uppercase border-b border-slate-200">
              <tr>
                <th className="p-5">البند</th>
                <th className="p-5">التصنيف</th>
                <th className="p-5">المبلغ</th>
                <th className="p-5">التاريخ</th>
                <th className="p-5 w-16"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredExpenses.map((expense) => (
                <tr
                  key={expense.id}
                  className="hover:bg-slate-50/50 transition-colors group"
                >
                  <td className="p-5">
                    <div className="font-bold text-slate-900 text-base">
                      {expense.title}
                    </div>
                    {expense.notes && (
                      <div className="text-sm text-slate-500 mt-1">
                        {expense.notes}
                      </div>
                    )}
                  </td>
                  <td className="p-5">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200">
                      <Tag size={14} strokeWidth={2} />
                      {expense.category}
                    </span>
                  </td>
                  <td className="p-5 font-bold text-red-600 text-lg">
                    {expense.amount}{" "}
                    <span className="text-sm text-red-400">ج.م</span>
                  </td>
                  <td className="p-5 font-mono font-medium text-sm text-slate-600">
                    {expense.date}
                  </td>
                  <td className="p-5 text-center">
                    <button
                      onClick={() => handleDelete(expense.id)}
                      aria-label="حذف المصروف"
                      className="p-2.5 min-w-[44px] min-h-[44px] flex items-center justify-center text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all focus-visible:ring-2 focus-visible:ring-red-500/30"
                      title="حذف"
                    >
                      <Trash2 size={18} strokeWidth={2} />
                    </button>
                  </td>
                </tr>
              ))}
              {filteredExpenses.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-0">
                    <EmptyState icon={Wallet} message="لا توجد مصروفات مسجلة" />
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="تسجيل مصروف"
        footer={
          <>
            <button
              onClick={() => setIsModalOpen(false)}
              className="flex-1 px-6 py-3 bg-white border border-gray-200 text-gray-700 font-bold rounded-xl hover:bg-gray-100 transition-all"
            >
              إلغاء
            </button>
            <button
              type="submit"
              form="expenseForm"
              className="flex-1 px-6 py-3 bg-red-600 text-white font-bold rounded-xl hover:bg-red-700 transition-all shadow-lg shadow-red-600/20"
            >
              حفظ
            </button>
          </>
        }
      >
        <form id="expenseForm" onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="expenseTitle" className="block text-sm font-bold text-gray-900">
              اسم البند
            </label>
            <input
              id="expenseTitle"
              name="title"
              required
              type="text"
              placeholder="مثال: شراء أقلام سبورة"
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-red-500 focus:ring-4 focus:ring-red-500/10 outline-none transition-all placeholder-gray-600"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="expenseAmount" className="block text-sm font-bold text-gray-900">
                المبلغ
              </label>
              <div className="relative">
                <Banknote
                  className="absolute start-3 top-1/2 -translate-y-1/2 text-gray-500"
                  size={18}
                />
                <input
                  id="expenseAmount"
                  name="amount"
                  required
                  type="number"
                  min="0"
                  placeholder="0.00"
                  className="w-full ps-10 pe-3 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-red-500 focus:ring-4 focus:ring-red-500/10 outline-none transition-all font-bold placeholder-gray-600"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <label htmlFor="expenseDate" className="block text-sm font-bold text-gray-900">
                التاريخ
              </label>
              <input
                id="expenseDate"
                name="date"
                required
                type="date"
                defaultValue={toISODate(new Date())}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-red-500 focus:ring-4 focus:ring-red-500/10 outline-none transition-all font-mono text-sm font-bold"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="expenseCategory" className="block text-sm font-bold text-gray-900">
              التصنيف
            </label>
            <select
              id="expenseCategory"
              name="category"
              required
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-red-500 focus:ring-4 focus:ring-red-500/10 outline-none transition-all appearance-none font-bold text-gray-700"
            >
              {Object.values(ExpenseCategory).map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="expenseNotes" className="block text-sm font-bold text-gray-900">
              ملاحظات (اختياري)
            </label>
            <textarea
              id="expenseNotes"
              name="notes"
              rows={2}
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-red-500 focus:ring-4 focus:ring-red-500/10 outline-none transition-all resize-none placeholder-gray-600"
            ></textarea>
          </div>
        </form>
      </Modal>
    </div>
  );
};
