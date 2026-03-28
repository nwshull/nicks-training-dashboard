"use client";

interface Props {
  weeks: number;
  onWeeksChange: (weeks: number) => void;
}

const OPTIONS = [4, 8, 12, 24, 52];

export default function WeekPicker({ weeks, onWeeksChange }: Props) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-sm text-gray-500">Show:</span>
      {OPTIONS.map((w) => (
        <button
          key={w}
          onClick={() => onWeeksChange(w)}
          className={`px-3 py-1 text-sm rounded-lg transition-colors ${
            weeks === w
              ? "bg-blue-500 text-white"
              : "bg-gray-100 text-gray-600 hover:bg-gray-200"
          }`}
        >
          {w}w
        </button>
      ))}
    </div>
  );
}
