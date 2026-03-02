import React from "react";

interface ExamResultRecord {
  id: string;
  score: number;
  exam?: {
    title: string;
    date: string;
    maxScore: number;
    passingScore: number;
  };
}

interface ExamResultListItemProps {
  record: ExamResultRecord;
}

export const ExamResultListItem: React.FC<ExamResultListItemProps> = ({
  record,
}) => {
  if (!record.exam) return null;

  const perc = record.score / record.exam.maxScore;
  const isPassing = record.score >= record.exam.passingScore;

  return (
    <div className="p-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
      <div>
        <h4 className="font-bold text-gray-900 text-sm mb-0.5">
          {record.exam.title}
        </h4>
        <p className="text-xs text-gray-600 font-mono">{record.exam.date}</p>
      </div>
      <div className="flex items-center gap-3">
        <div className="text-end">
          <div className="font-bold text-gray-900 text-lg">
            {record.score}{" "}
            <span className="text-xs text-gray-500">
              / {record.exam.maxScore}
            </span>
          </div>
          <div
            className={`text-[10px] font-bold ${isPassing ? "text-emerald-700" : "text-red-700"}`}
          >
            {isPassing ? "ناجح" : "راسب"} ({Math.round(perc * 100)}%)
          </div>
        </div>
        <div
          className={`w-1.5 h-10 rounded-full ${isPassing ? "bg-emerald-500" : "bg-red-500"}`}
        />
      </div>
    </div>
  );
};
