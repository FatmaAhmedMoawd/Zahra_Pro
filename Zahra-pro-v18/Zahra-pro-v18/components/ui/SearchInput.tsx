import React from "react";
import { Search } from "lucide-react";

interface SearchInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  containerClassName?: string;
}

export const SearchInput: React.FC<SearchInputProps> = ({
  containerClassName = "",
  className = "",
  ...props
}) => {
  return (
    <div className={`relative ${containerClassName}`}>
      <Search
        className="absolute start-4 top-1/2 -translate-y-1/2 text-slate-400"
        size={20}
        strokeWidth={2}
      />
      <input
        type="text"
        aria-label="بحث"
        className={`w-full ps-11 pe-4 py-3 bg-white md:bg-slate-50 border border-slate-200 md:border-transparent rounded-xl focus:bg-white focus:border-blue-300 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all placeholder-slate-400 text-slate-900 font-medium ${className}`}
        {...props}
      />
    </div>
  );
};
