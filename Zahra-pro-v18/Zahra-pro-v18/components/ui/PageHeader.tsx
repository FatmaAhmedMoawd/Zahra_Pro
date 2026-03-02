import React from "react";

interface PageHeaderProps {
  title: string;
  description: string;
  actions?: React.ReactNode;
  className?: string;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  description,
  actions,
  className = "",
}) => {
  return (
    <div
      className={`flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8 ${className}`}
    >
      <div>
        <h2 className="text-2xl md:text-3xl font-bold text-slate-900 tracking-tight">
          {title}
        </h2>
        <p className="text-sm text-slate-500 mt-1.5 font-medium">
          {description}
        </p>
      </div>
      {actions && <div className="flex gap-3 w-full md:w-auto">{actions}</div>}
    </div>
  );
};
