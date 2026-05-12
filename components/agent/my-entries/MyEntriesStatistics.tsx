import { memo } from "react";
import StatCard from "@/components/admin/stat-card";
import {
  FileSpreadsheet,
  CheckCircle,
  X,
  TrendingUp,
  Calendar,
} from "lucide-react";

interface Statistics {
  total: number;
  active: number;
  removed: number;
  recentAdditions: number;
  thisWeek: number;
  thisMonth: number;
}

interface MyEntriesStatisticsProps {
  statistics: Statistics;
}

function MyEntriesStatistics({ statistics }: MyEntriesStatisticsProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
      <StatCard
        title="Total Entries"
        value={statistics.total}
        icon={FileSpreadsheet}
        gradient="from-[#1F56A3] to-[#192B42]"
        subtitle="All IDNC entries"
      />
      <StatCard
        title="Active Entries"
        value={statistics.active}
        icon={CheckCircle}
        gradient="from-[#1F56A3] to-[#192B42]"
        subtitle="Currently active"
      />
      <StatCard
        title="Deactivated Entries"
        value={statistics.removed}
        icon={X}
        gradient="from-[#BA2C2C] to-[#192B42]"
        subtitle="Deactivated"
      />
      <StatCard
        title="Recent Entries"
        value={statistics.recentAdditions}
        icon={TrendingUp}
        gradient="from-[#FFC20E] to-[#1F56A3]"
        subtitle="Last 24 hours"
      />
      <StatCard
        title="This Week Entries"
        value={statistics.thisWeek}
        icon={Calendar}
        gradient="from-[#1F56A3] to-[#FFC20E]"
        subtitle="Added this week"
      />
      <StatCard
        title="This Month Entries"
        value={statistics.thisMonth}
        icon={TrendingUp}
        gradient="from-[#192B42] to-[#1F56A3]"
        subtitle="Monthly additions"
      />
    </div>
  );
}

export default memo(MyEntriesStatistics);
