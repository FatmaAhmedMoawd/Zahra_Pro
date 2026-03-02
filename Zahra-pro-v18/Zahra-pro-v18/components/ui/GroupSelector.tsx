import React, { useMemo } from "react";
import { useStore } from "../../store";
import { Users } from "lucide-react";
import { formatTime } from "../../utils";

interface GroupSelectorProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  onValueChange?: (value: string) => void;
  includeAllOption?: boolean;
  filterGrade?: string;
  className?: string;
  label?: string;
  placeholder?: string;
}

export const GroupSelector: React.FC<GroupSelectorProps> = ({
  value,
  onChange,
  onValueChange,
  includeAllOption = false,
  filterGrade,
  className = "",
  label,
  placeholder = "اختر المجموعة...",
  required = false,
  ...props
}) => {
  const { groups } = useStore();

  const filteredGroups = useMemo(() => {
    if (!filterGrade || filterGrade === "all") return groups;
    return groups.filter((g) => (g.grade as string) === filterGrade);
  }, [groups, filterGrade]);

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    if (onChange) onChange(e);
    if (onValueChange) onValueChange(e.target.value);
  };

  return (
    <div className={`relative ${className}`}>
      {label && (
        <label htmlFor={props.id || props.name} className="block text-sm font-bold text-slate-900 mb-1.5">
          {label}
        </label>
      )}
      <div className="relative">
        <Users
          className="absolute start-4 top-1/2 -translate-y-1/2 text-slate-400"
          size={18}
          strokeWidth={2}
        />
        <select
          id={props.id || props.name}
          className="w-full ps-11 pe-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-blue-300 focus:ring-4 focus:ring-blue-500/10 outline-none text-slate-900 font-medium cursor-pointer transition-all appearance-none"
          value={value}
          onChange={handleChange}
          required={required}
          {...props}
        >
          {includeAllOption && <option value="all">كل المجموعات</option>}
          <option value="" disabled={required}>
            {placeholder}
          </option>
          {filteredGroups.map((group) => (
            <option key={group.id} value={group.id}>
              {group.name} ({group.days} - {formatTime(group.time)})
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};
