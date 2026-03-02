import React, { useState, useEffect } from "react";
import { Users, User } from "lucide-react";
import { PageHeader } from "./ui/PageHeader";
import { Students } from "./Students";
import { Groups } from "./Groups";
import { useUiStore } from "../uiStore";

export const Directory: React.FC = () => {
  const [activeTab, setActiveTab] = useState<"students" | "groups">("students");
  const { tempState, setTempState } = useUiStore();

  useEffect(() => {
    if (
      tempState.targetTab === "students" ||
      tempState.targetTab === "groups"
    ) {
      setActiveTab(tempState.targetTab);
      setTempState({ targetTab: undefined });
    }
  }, [tempState, setTempState]);

  return (
    <div className="space-y-6 md:space-y-8 animate-in fade-in duration-500 min-w-0 overflow-x-hidden">
      <PageHeader
        title="الطلاب والمجموعات"
        description="إدارة سجلات الطلاب وتوزيع المجموعات الدراسية"
      />

      <div className="bg-white p-2.5 rounded-3xl shadow-sm border border-slate-200 flex flex-col gap-3">
        <div className="flex p-1.5 bg-slate-100/80 rounded-2xl">
          <button
            onClick={() => setActiveTab("students")}
            className={`flex-1 py-3 text-sm font-bold rounded-xl transition-all flex items-center justify-center gap-2 outline-none focus-visible:ring-2 focus-visible:ring-blue-500/20 ${activeTab === "students" ? "bg-white text-blue-600 shadow-sm" : "text-slate-500 hover:text-slate-700 hover:bg-slate-200/50"}`}
          >
            <User size={18} strokeWidth={2} />
            الطلاب
          </button>
          <button
            onClick={() => setActiveTab("groups")}
            className={`flex-1 py-3 text-sm font-bold rounded-xl transition-all flex items-center justify-center gap-2 outline-none focus-visible:ring-2 focus-visible:ring-blue-500/20 ${activeTab === "groups" ? "bg-white text-blue-600 shadow-sm" : "text-slate-500 hover:text-slate-700 hover:bg-slate-200/50"}`}
          >
            <Users size={18} strokeWidth={2} />
            المجموعات
          </button>
        </div>
      </div>

      <div className="mt-6">
        {activeTab === "students" && <Students />}
        {activeTab === "groups" && <Groups />}
      </div>
    </div>
  );
};
