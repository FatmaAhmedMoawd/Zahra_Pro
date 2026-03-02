import React from "react";
import { GradeLevel } from "../../types";
import { LayoutGrid } from "lucide-react";

interface GradeSelectorProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  onValueChange?: (value: string) => void;
  includeAllOption?: boolean;
  className?: string;
  label?: string;
}

export const GradeSelector: React.FC<GradeSelectorProps> = ({
  value,
  onChange,
  onValueChange,
  includeAllOption = true,
  className = "",
  label,
  ...props
}) => {
  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    if (onChange) onChange(e);
    if (onValueChange) onValueChange(e.target.value);
  };

  return (
    <div className={`relative ${className}`}>
      {label && (
        <label htmlFor={props.id || props.name || "gradeSelector"} className="block text-sm font-bold text-slate-900 mb-1.5">
          {label}
        </label>
      )}
      <div className="relative">
        <LayoutGrid
          className="absolute start-4 top-1/2 -translate-y-1/2 text-slate-400"
          size={18}
          strokeWidth={2}
        />
        <select
          id={props.id || props.name || "gradeSelector"}
          className="w-full ps-11 pe-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-blue-300 focus:ring-4 focus:ring-blue-500/10 outline-none text-slate-900 font-medium cursor-pointer transition-all appearance-none"
          value={value}
          onChange={handleChange}
          {...props}
        >
          {includeAllOption && <option value="all">كل الصفوف الدراسية</option>}
          {Object.values(GradeLevel).map((grade) => (
            <option key={grade} value={grade}>
              {grade}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};
