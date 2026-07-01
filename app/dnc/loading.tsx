import { AdminPageLoader } from "@/components/admin/AdminPageLoader";

export default function DNCLoading() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-gray-900 flex items-center justify-center">
      <AdminPageLoader />
    </div>
  );
}
