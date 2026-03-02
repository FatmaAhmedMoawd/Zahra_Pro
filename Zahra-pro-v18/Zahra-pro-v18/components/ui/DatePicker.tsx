import React, { useRef } from "react";
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { parseISODate, toISODate } from "../../utils";

interface DatePickerProps {
  value: string;
  onChange: (date: string) => void;
  className?: string;
}

export const DatePicker: React.FC<DatePickerProps> = ({
  value,
  onChange,
  className,
}) => {
  const dateInputRef = useRef<HTMLInputElement>(null);

  const handlePrevDay = () => {
    const date = parseISODate(value);
    date.setDate(date.getDate() - 1);
    onChange(toISODate(date));
  };

  const handleNextDay = () => {
    const date = parseISODate(value);
    date.setDate(date.getDate() + 1);
    onChange(toISODate(date));
  };

  const handleToday = () => {
    onChange(toISODate(new Date()));
  };

  const displayDate = parseISODate(value).toLocaleDateString("ar-EG", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <div
      className={`flex flex-col sm:flex-row items-stretch sm:items-center gap-2 bg-white p-2 rounded-2xl border border-slate-200 shadow-sm ${className}`}
    >
      <div className="flex items-center gap-1.5 flex-1 min-w-0">
        <button
          onClick={handleNextDay}
          aria-label="اليوم التالي"
          className="p-2.5 min-w-[44px] min-h-[44px] flex items-center justify-center hover:bg-slate-100 text-slate-700 rounded-xl transition-colors shrink-0"
          title="اليوم التالي"
        >
          <ChevronLeft size={20} strokeWidth={2} />
        </button>

        <div className="flex-1 relative group min-w-0">
          <div
            className="flex items-center justify-center gap-2.5 px-3 py-2.5 cursor-pointer hover:bg-slate-50 rounded-xl transition-colors border border-transparent hover:border-slate-200 min-h-[44px]"
            onClick={() => {
              try {
                dateInputRef.current?.showPicker?.();
              } catch {
                dateInputRef.current?.focus();
              }
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                try {
                  dateInputRef.current?.showPicker?.();
                } catch {
                  dateInputRef.current?.focus();
                }
              }
            }}
            role="button"
            tabIndex={0}
          >
            <CalendarIcon size={18} className="text-blue-600 shrink-0" strokeWidth={2} />
            <span className="font-bold text-slate-900 text-xs sm:text-sm select-none truncate">
              {displayDate}
            </span>
          </div>
          <input
            ref={dateInputRef}
            type="date"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="absolute bottom-0 start-1/2 -translate-x-1/2 opacity-0 pointer-events-none w-0 h-0"
            title="اختر التاريخ"
            tabIndex={-1}
          />
        </div>

        <button
          onClick={handlePrevDay}
          aria-label="اليوم السابق"
          className="p-2.5 min-w-[44px] min-h-[44px] flex items-center justify-center hover:bg-slate-100 text-slate-700 rounded-xl transition-colors shrink-0"
          title="اليوم السابق"
        >
          <ChevronRight size={20} strokeWidth={2} />
        </button>
      </div>

      <button
        onClick={handleToday}
        className="px-4 py-2.5 min-h-[44px] text-sm font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-xl transition-colors whitespace-nowrap w-full sm:w-auto"
      >
        اليوم
      </button>
    </div>
  );
};
