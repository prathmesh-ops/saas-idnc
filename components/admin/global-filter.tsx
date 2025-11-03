"use client";

import { Search, Calendar, Users, Filter } from "lucide-react";
import { Input } from "@/components/ui/input";

export interface GlobalFilterState {
  search: string;
  dateRange: "7days" | "30days" | "90days" | "all";
  agentFilter: string;
  statusFilter: string;
}

interface GlobalFilterProps {
  filters: GlobalFilterState;
  onFiltersChange: (filters: GlobalFilterState) => void;
  availableAgents?: Array<{ id: string; name: string }>;
  showAgentFilter?: boolean;
  showStatusFilter?: boolean;
  statusOptions?: Array<{ value: string; label: string }>;
}

export function GlobalFilter({
  filters,
  onFiltersChange,
  availableAgents = [],
  showAgentFilter = true,
  showStatusFilter = true,
  statusOptions = [
    { value: "all", label: "All Status" },
    { value: "active", label: "Active" },
    { value: "inactive", label: "Inactive" },
  ],
}: GlobalFilterProps) {
  const handleSearchChange = (value: string) => {
    onFiltersChange({ ...filters, search: value });
  };

  const handleDateRangeChange = (value: GlobalFilterState["dateRange"]) => {
    onFiltersChange({ ...filters, dateRange: value });
  };

  const handleAgentFilterChange = (value: string) => {
    onFiltersChange({ ...filters, agentFilter: value });
  };

  const handleStatusFilterChange = (value: string) => {
    onFiltersChange({ ...filters, statusFilter: value });
  };

  const handleReset = () => {
    onFiltersChange({
      search: "",
      dateRange: "7days",
      agentFilter: "all",
      statusFilter: "all",
    });
  };

  return (
    <div className="bg-card border rounded-2xl p-6 shadow-lg space-y-4">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Filter className="w-5 h-5 text-primary" />
          <h3 className="font-semibold text-lg">Filters</h3>
        </div>
        <button
          onClick={handleReset}
          className="text-sm text-muted-foreground hover:text-primary transition-colors"
        >
          Reset All
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search..."
            value={filters.search}
            onChange={(e) => handleSearchChange(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Date Range */}
        <div className="relative">
          <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none z-10" />
          <select
            value={filters.dateRange}
            onChange={(e) => handleDateRangeChange(e.target.value as GlobalFilterState["dateRange"])}
            className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-background"
          >
            <option value="7days">Last 7 Days</option>
            <option value="30days">Last 30 Days</option>
            <option value="90days">Last 90 Days</option>
            <option value="all">All Time</option>
          </select>
        </div>

        {/* Agent Filter */}
        {showAgentFilter && (
          <div className="relative">
            <Users className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none z-10" />
            <select
              value={filters.agentFilter}
              onChange={(e) => handleAgentFilterChange(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-background"
            >
              <option value="all">All Agents</option>
              {availableAgents.map((agent) => (
                <option key={agent.id} value={agent.id}>
                  {agent.name}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Status Filter */}
        {showStatusFilter && (
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none z-10" />
            <select
              value={filters.statusFilter}
              onChange={(e) => handleStatusFilterChange(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-background"
            >
              {statusOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>
    </div>
  );
}
