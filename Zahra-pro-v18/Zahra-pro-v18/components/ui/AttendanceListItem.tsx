import React from "react";
import { Check, X, AlertCircle, BookOpen } from "lucide-react";
import { parseISODate } from "../../utils";
import { StatusBadge } from "./StatusBadge";

interface AttendanceRecord {
  id: string;
  date: string;
  status: "present" | "absent" | "excused";
  studentName?: string;
}

interface AttendanceListItemProps {
  record: AttendanceRecord;
  showStudentInfo?: boolean;
  session?: { topic: string } | null;
  detailedDate?: boolean;
}

export const AttendanceListItem: React.FC<AttendanceListItemProps> = ({
  record,
  showStudentInfo = false,
  session,
  detailedDate = false,
}) => {
  return (
    <div
      className={`flex flex-col gap-3 p-4 hover:bg-gray-50 rounded-xl transition-colors border border-transparent hover:border-gray-100 ${!detailedDate ? "flex-row items-center justify-between p-3" : ""}`}
    >
      <div
        className={`flex items-center justify-between ${!detailedDate ? "w-full" : ""}`}
      >
        <div className="flex items-center gap-3">
          {detailedDate && (
            <div
              className={`w-2 h-12 rounded-full ${record.status === "present" ? "bg-emerald-500" : record.status === "absent" ? "bg-red-500" : "bg-amber-500"}`}
            />
          )}
          {showStudentInfo && record.studentName && !detailedDate && (
            <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-700 flex items-center justify-center font-bold shrink-0 border border-blue-100">
              {record.studentName.charAt(0)}
            </div>
          )}
          <div>
            {showStudentInfo && record.studentName && !detailedDate && (
              <p className="font-bold text-gray-900 text-sm">
                {record.studentName}
              </p>
            )}
            {detailedDate ? (
              <>
                <p className="font-bold text-gray-900 text-sm">
                  {parseISODate(record.date).toLocaleDateString("ar-EG", {
                    weekday: "long",
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </p>
                <p className="text-xs text-gray-600 font-mono" dir="ltr">
                  {record.date}
                </p>
              </>
            ) : (
              <p
                className="text-sm text-gray-600 font-mono font-medium"
                dir="ltr"
              >
                {record.date}
              </p>
            )}
          </div>
        </div>

        {detailedDate ? (
          <div>
            <StatusBadge status={record.status} size="sm" />
          </div>
        ) : (
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold
            ${
              record.status === "present"
                ? "bg-emerald-50 text-emerald-700"
                : record.status === "absent"
                  ? "bg-red-50 text-red-700"
                  : "bg-amber-50 text-amber-700"
            }
          `}
          >
            {record.status === "present" ? (
              <Check size={14} />
            ) : record.status === "absent" ? (
              <X size={14} />
            ) : (
              <AlertCircle size={14} />
            )}
            {record.status === "present"
              ? "حضور"
              : record.status === "absent"
                ? "غياب"
                : "عذر"}
          </span>
        )}
      </div>

      {session && detailedDate && (
        <div className="me-5 bg-gray-50 p-2.5 rounded-lg border border-gray-100 flex items-start gap-2">
          <BookOpen size={14} className="text-blue-600 mt-0.5 shrink-0" />
          <div className="text-xs text-gray-700">
            <p className="font-bold text-blue-900">{session.topic}</p>
          </div>
        </div>
      )}
    </div>
  );
};
