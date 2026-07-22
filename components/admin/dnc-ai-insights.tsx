"use client";

import { TrendingUp, AlertTriangle, CheckCircle, Phone, Activity } from "lucide-react";

interface DNCEntry {
  id: string;
  consumer_name: string;
  phone_number: string;
  added_by: string;
  date_added: string;
  status: string;
}

interface DNCAIInsightsProps {
  entries: DNCEntry[];
}

export function DNCAIInsights({ entries }: DNCAIInsightsProps) {
  // Calculate insights
  const totalEntries = entries.length;
  const activeEntries = entries.filter((e) => e.status === "active").length;
  const removedEntries = entries.filter((e) => e.status === "removed").length;

  // Recent additions
  const oneDayAgo = new Date(Date.now() - 86400000);
  const oneWeekAgo = new Date(Date.now() - 7 * 86400000);
  const recentAdditions = entries.filter(
    (e) => new Date(e.date_added) > oneDayAgo
  ).length;
  const thisWeekCount = entries.filter(
    (e) => new Date(e.date_added) > oneWeekAgo
  ).length;

  // Top contributors
  const agentCounts = entries.reduce((acc, entry) => {
    acc[entry.added_by] = (acc[entry.added_by] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const topContributors = Object.entries(agentCounts)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 3)
    .map(([name, count]) => ({ name, count }));

  const insights = [
    {
      type: "success",
      icon: CheckCircle,
      title: "Registry Growing",
      description: `${thisWeekCount} new entries added this week. Your DNC registry is actively maintained.`,
      color: "text-green-600",
      bgColor: "bg-green-50",
    },
    {
      type: "info",
      icon: TrendingUp,
      title: "Active Protection",
      description: `${activeEntries} phone numbers are currently protected. This helps maintain TCPA compliance.`,
      color: "text-blue-600",
      bgColor: "bg-blue-50",
    },
    {
      type: "warning",
      icon: AlertTriangle,
      title: "Recent Activity",
      description: `${recentAdditions} entries added in the last 24 hours. Monitor for unusual patterns.`,
      color: "text-orange-600",
      bgColor: "bg-orange-50",
    },
    {
      type: "info",
      icon: Phone,
      title: "Registry Size",
      description: `Total of ${totalEntries} entries with ${removedEntries} removed. Regular cleanup recommended.`,
      color: "text-purple-600",
      bgColor: "bg-purple-50",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Overview */}
      <div className="bg-gradient-to-br from-emerald-50 to-teal-50 rounded-2xl p-6 border border-emerald-200">
        <div className="flex items-center gap-3 mb-4">
          <Activity className="w-6 h-6 text-emerald-600" />
          <h3 className="text-lg font-bold text-emerald-900">AI Analysis</h3>
        </div>
        <p className="text-sm text-emerald-700 leading-relaxed">
          Based on your DNC registry data, we&apos;ve identified key patterns and trends
          to help you maintain compliance and optimize your calling operations.
        </p>
      </div>

      {/* Insights */}
      <div className="space-y-4">
        <h4 className="font-semibold text-foreground">Key Insights</h4>
        {insights.map((insight, index) => (
          <div
            key={index}
            className={`${insight.bgColor} rounded-xl p-4 border border-${insight.color.replace('text-', '')}/20`}
          >
            <div className="flex items-start gap-3">
              <div className={`p-2 bg-white rounded-lg shadow-sm`}>
                <insight.icon className={`w-5 h-5 ${insight.color}`} />
              </div>
              <div className="flex-1">
                <h5 className={`font-semibold mb-1 ${insight.color}`}>
                  {insight.title}
                </h5>
                <p className="text-sm text-gray-700">{insight.description}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Top Contributors */}
      {topContributors.length > 0 && (
        <div className="bg-card border rounded-xl p-4">
          <h4 className="font-semibold text-foreground mb-3">Top Contributors</h4>
          <div className="space-y-2">
            {topContributors.map((contributor, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-3 bg-muted rounded-lg"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center font-bold text-sm">
                    {index + 1}
                  </div>
                  <div>
                    <p className="font-medium text-sm">{contributor.name}</p>
                    <p className="text-xs text-muted-foreground">Agent</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-emerald-600">{contributor.count}</p>
                  <p className="text-xs text-muted-foreground">entries</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recommendations */}
      <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl p-4 border border-blue-200">
        <h4 className="font-semibold text-blue-900 mb-3">Recommendations</h4>
        <ul className="space-y-2 text-sm text-blue-800">
          <li className="flex items-start gap-2">
            <span className="text-blue-600 mt-0.5">•</span>
            <span>Review and remove outdated entries quarterly</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-blue-600 mt-0.5">•</span>
            <span>Cross-reference with National DNC Registry monthly</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-blue-600 mt-0.5">•</span>
            <span>Train agents on proper DNC entry procedures</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-blue-600 mt-0.5">•</span>
            <span>Monitor for duplicate entries to maintain data quality</span>
          </li>
        </ul>
      </div>
    </div>
  );
}
