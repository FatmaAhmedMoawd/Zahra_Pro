import React, { useMemo } from "react";
import { useStore } from "../../store";
import { User } from "lucide-react";

interface StudentSelectorProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  onValueChange?: (value: string) => void;
  filterGroupId?: string;
  filterGrade?: string;
  className?: string;
  label?: string;
  placeholder?: string;
}

export const StudentSelector: React.FC<StudentSelectorProps> = ({
  value,
  onChange,
  onValueChange,
  filterGroupId,
  filterGrade,
  className = "",
  label,
  placeholder = "اختر الطالب...",
  required = false,
  ...props
}) => {
  const { students } = useStore();

  const filteredStudents = useMemo(() => {
    let result = students;
    if (filterGroupId && filterGroupId !== "all") {
      result = result.filter((s) => s.groupId === filterGroupId);
    }
    if (filterGrade && filterGrade !== "all") {
      result = result.filter((s) => (s.grade as string) === filterGrade);
    }
    return result.sort((a, b) => a.name.localeCompare(b.name));
  }, [students, filterGroupId, filterGrade]);

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    if (onChange) onChange(e);
    if (onValueChange) onValueChange(e.target.value);
  };

  return (
    <div className={`relative ${className}`}>
      {label && (
        <label htmlFor={props.id || props.name} className="block text-sm font-bold text-gray-900 mb-1.5">
          {label}
        </label>
      )}
      <div className="relative">
        <User
          className="absolute start-3 top-1/2 -translate-y-1/2 text-gray-500"
          size={18}
        />
        <select
          id={props.id || props.name}
          className="w-full ps-10 pe-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none text-gray-900 font-bold cursor-pointer transition-all appearance-none"
          value={value}
          onChange={handleChange}
          required={required}
          {...props}
        >
          <option value="" disabled={required}>
            {placeholder}
          </option>
          {filteredStudents.map((student) => (
            <option key={student.id} value={student.id}>
              {student.name} ({student.grade})
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};
