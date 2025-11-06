"use client";

import { Search, Calendar, Users, Filter } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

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
    <div className="bg-card border rounded-2xl p-6 shadow-sm space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <Filter className="w-5 h-5 text-primary" />
          <h3 className="font-semibold text-lg">Filters</h3>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleReset}
          className="text-muted-foreground hover:text-primary"
        >
          Reset All
        </Button>
      </div>

      {/* Filters */}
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
          <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground z-10 pointer-events-none" />
          <Select
            value={filters.dateRange}
            onValueChange={(value: string) =>
              handleDateRangeChange(value as GlobalFilterState["dateRange"])
            }
          >
            <SelectTrigger className="pl-10">
              <SelectValue placeholder="Select Range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7days">Last 7 Days</SelectItem>
              <SelectItem value="30days">Last 30 Days</SelectItem>
              <SelectItem value="90days">Last 90 Days</SelectItem>
              <SelectItem value="all">All Time</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Agent Filter */}
        {showAgentFilter && (
          <div className="relative">
            <Users className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground z-10 pointer-events-none" />
            <Select
              value={filters.agentFilter}
              onValueChange={(value: string) => handleAgentFilterChange(value)}
            >
              <SelectTrigger className="pl-10">
                <SelectValue placeholder="Select Agent" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Agents</SelectItem>
                {availableAgents.map((agent) => (
                  <SelectItem key={agent.id} value={agent.id}>
                    {agent.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        {/* Status Filter */}
        {showStatusFilter && (
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground z-10 pointer-events-none" />
            <Select
              value={filters.statusFilter}
              onValueChange={(value: string) => handleStatusFilterChange(value)}
            >
              <SelectTrigger className="pl-10">
                <SelectValue placeholder="Select Status" />
              </SelectTrigger>
              <SelectContent>
                {statusOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
      </div>
    </div>
  );
}
