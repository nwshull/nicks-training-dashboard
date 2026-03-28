"use client";

export default function DashboardSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-[370px] bg-gray-100 rounded-xl" />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="h-[370px] bg-gray-100 rounded-xl" />
        <div className="h-[370px] bg-gray-100 rounded-xl" />
      </div>
      <div className="h-[400px] bg-gray-100 rounded-xl" />
    </div>
  );
}
