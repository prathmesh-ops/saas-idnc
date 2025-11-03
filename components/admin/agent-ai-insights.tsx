"use client";

import { TrendingUp, AlertTriangle, CheckCircle, Users, Activity } from "lucide-react";

interface Agent {
  id: string;
  agent_name: string;
  email: string;
  total_entries: number;
  status?: string;
  last_activity: string;
}

interface AgentAIInsightsProps {
  agents: Agent[];
}

export function AgentAIInsights({ agents }: AgentAIInsightsProps) {
  // Calculate insights
  const totalAgents = agents.length;
  const activeAgents = agents.filter((a) => (a.status || "active") === "active").length;
  const totalEntries = agents.reduce((sum, a) => sum + a.total_entries, 0);
  const avgEntries = totalAgents > 0 ? (totalEntries / totalAgents).toFixed(1) : 0;

  // Find top performers
  const topPerformers = [...agents]
    .sort((a, b) => b.total_entries - a.total_entries)
    .slice(0, 3);

  // Find inactive agents
  const oneDayAgo = new Date(Date.now() - 86400000);
  const inactiveAgents = agents.filter(
    (a) => new Date(a.last_activity) < oneDayAgo
  );

  const insights = [
    {
      type: "success",
      icon: CheckCircle,
      title: "Strong Performance",
      description: `${topPerformers.length} agents are performing above average with ${topPerformers.reduce((sum, a) => sum + a.total_entries, 0)} total entries.`,
      color: "text-green-600",
      bgColor: "bg-green-50",
    },
    {
      type: "info",
      icon: TrendingUp,
      title: "Average Productivity",
      description: `Each agent averages ${avgEntries} DNC entries. Consider setting goals to improve this metric.`,
      color: "text-blue-600",
      bgColor: "bg-blue-50",
    },
    {
      type: "warning",
      icon: AlertTriangle,
      title: "Inactive Agents Detected",
      description: `${inactiveAgents.length} agents haven&apos;t been active in the last 24 hours. Consider reaching out for engagement.`,
      color: "text-orange-600",
      bgColor: "bg-orange-50",
    },
    {
      type: "info",
      icon: Users,
      title: "Team Size",
      description: `You have ${activeAgents} active agents out of ${totalAgents} total. Maintain regular communication for best results.`,
      color: "text-purple-600",
      bgColor: "bg-purple-50",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Overview */}
      <div className="bg-gradient-to-br from-purple-50 to-indigo-50 rounded-2xl p-6 border border-purple-200">
        <div className="flex items-center gap-3 mb-4">
          <Activity className="w-6 h-6 text-purple-600" />
          <h3 className="text-lg font-bold text-purple-900">AI Analysis</h3>
        </div>
        <p className="text-sm text-purple-700 leading-relaxed">
          Based on your agent data, we&apos;ve identified key patterns and recommendations
          to help optimize your team&apos;s performance and engagement.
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

      {/* Top Performers */}
      {topPerformers.length > 0 && (
        <div className="bg-card border rounded-xl p-4">
          <h4 className="font-semibold text-foreground mb-3">Top Performers</h4>
          <div className="space-y-2">
            {topPerformers.map((agent, index) => (
              <div
                key={agent.id}
                className="flex items-center justify-between p-3 bg-muted rounded-lg"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-white flex items-center justify-center font-bold text-sm">
                    {index + 1}
                  </div>
                  <div>
                    <p className="font-medium text-sm">{agent.agent_name}</p>
                    <p className="text-xs text-muted-foreground">{agent.email}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-primary">{agent.total_entries}</p>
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
            <span>Schedule regular check-ins with inactive agents</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-blue-600 mt-0.5">•</span>
            <span>Recognize top performers to maintain motivation</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-blue-600 mt-0.5">•</span>
            <span>Set monthly entry goals based on average performance</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-blue-600 mt-0.5">•</span>
            <span>Provide training for agents below average productivity</span>
          </li>
        </ul>
      </div>
    </div>
  );
}
