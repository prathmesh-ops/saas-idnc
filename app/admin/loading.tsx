import { DashboardSkeleton } from "@/components/ui/skeleton-loader";

export default function AdminLoading() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-gray-900">
      <DashboardSkeleton />
    </div>
  );
}
