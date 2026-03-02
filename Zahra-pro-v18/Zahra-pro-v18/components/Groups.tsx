import React, { useState, useMemo } from "react";
import { useStore } from "../store";
import { useUiStore } from "../uiStore";
import { Group } from "../types";
import { normalizeText } from "../utils";
import { Users, Plus } from "lucide-react";
import { SearchInput } from "./ui/SearchInput";
import { GroupFormModal } from "./students/GroupFormModal";
import { GroupsTab } from "./students/GroupsTab";
import { GradeSelector } from "./ui/GradeSelector";

export const Groups: React.FC = () => {
  const { students, groups, deleteGroup } = useStore();
  const { addToast, openConfirm } = useUiStore();

  const [searchTerm, setSearchTerm] = useState("");
  const [filterGrade, setFilterGrade] = useState<string>("all");

  const [isGroupModalOpen, setIsGroupModalOpen] = useState(false);
  const [editingGroup, setEditingGroup] = useState<Group | null>(null);

  const filteredGroups = useMemo(() => {
    const term = normalizeText(searchTerm);
    return groups.filter((group) => {
      const name = normalizeText(group.name);
      const location = normalizeText(group.location || "");
      const matchesSearch = name.includes(term) || location.includes(term);
      const matchesGrade = filterGrade === "all" || group.grade === (filterGrade as unknown);
      return matchesSearch && matchesGrade;
    });
  }, [groups, searchTerm, filterGrade]);

  const groupCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    students.forEach((s) => {
      if (s.groupId) {
        counts[s.groupId] = (counts[s.groupId] || 0) + 1;
      }
    });
    return counts;
  }, [students]);

  const handleDeleteGroup = (group: Group) => {
    openConfirm({
      title: "حذف المجموعة",
      message: `هل أنت متأكد من حذف المجموعة "${group.name}"؟ سيتم إلغاء تعيين الطلاب المرتبطين بها.`,
      variant: "danger",
      onConfirm: () => {
        deleteGroup(group.id);
        addToast("تم حذف المجموعة بنجاح", "success");
      },
    });
  };

  const openGroupModal = (group?: Group) => {
    setEditingGroup(group || null);
    setIsGroupModalOpen(true);
  };

  const closeGroupModal = () => {
    setEditingGroup(null);
    setIsGroupModalOpen(false);
  };

  const actions = (
    <button
      onClick={() => openGroupModal()}
      className="w-full md:w-auto bg-blue-600 text-white px-6 py-3 rounded-xl flex items-center justify-center gap-2 hover:bg-blue-700 transition-all shadow-md hover:shadow-lg active:scale-95 font-bold text-sm min-h-[48px]"
    >
      <Plus size={20} strokeWidth={2} />
      مجموعة جديدة
    </button>
  );

  return (
    <div className="space-y-6 md:space-y-8 animate-in fade-in duration-500">
      {/* PREVENTIVE COMMENT: Always use flex-col on mobile and sm:flex-row to prevent title/action overlap. */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
          <Users className="text-blue-600" size={24} />
          سجل المجموعات
        </h2>
        {actions}
      </div>

      <div className="bg-white p-2.5 rounded-3xl shadow-sm border border-slate-200 flex flex-col gap-3">
        <div className="flex flex-col md:flex-row gap-3 p-1.5">
          <div className="flex-1">
            <SearchInput
              placeholder="بحث عن مجموعة..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              containerClassName="h-full"
              className="h-full"
            />
          </div>
          <GradeSelector
            value={filterGrade}
            onValueChange={setFilterGrade}
            includeAllOption={true}
            className="md:w-64"
          />
        </div>
      </div>

      <GroupsTab
        filteredGroups={filteredGroups}
        groupCounts={groupCounts}
        openGroupModal={openGroupModal}
        handleDeleteGroup={handleDeleteGroup}
      />

      <GroupFormModal
        isOpen={isGroupModalOpen}
        onClose={closeGroupModal}
        editingGroup={editingGroup}
      />
    </div>
  );
};
