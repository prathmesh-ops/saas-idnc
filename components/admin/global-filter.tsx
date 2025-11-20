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
    <div className="bg-gradient-to-r from-muted/30 via-muted/20 to-transparent border rounded-2xl p-6 shadow-lg space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary/10 rounded-xl">
            <Filter className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h3 className="font-semibold text-lg text-foreground">Filters & Search</h3>
            <p className="text-xs text-muted-foreground">Refine your results</p>
          </div>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleReset}
          className="text-muted-foreground hover:text-primary hover:bg-primary/10 transition-all"
        >
          Reset All
        </Button>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Search */}
        <div className="relative group">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
          <Input
            type="text"
            placeholder="Search agents..."
            value={filters.search}
            onChange={(e) => handleSearchChange(e.target.value)}
            className="pl-10 bg-background hover:border-primary/50 focus:border-primary transition-all"
          />
        </div>

        {/* Date Range */}
        <div className="relative group">
          <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground z-10 pointer-events-none group-focus-within:text-primary transition-colors" />
          <Select
            value={filters.dateRange}
            onValueChange={(value: string) =>
              handleDateRangeChange(value as GlobalFilterState["dateRange"])
            }
          >
            <SelectTrigger className="pl-10 hover:border-primary/50 transition-all">
              <SelectValue placeholder="Select Range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7days">📅 Last 7 Days</SelectItem>
              <SelectItem value="30days">📅 Last 30 Days</SelectItem>
              <SelectItem value="90days">📅 Last 90 Days</SelectItem>
              <SelectItem value="all">🌍 All Time</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Agent Filter */}
        {showAgentFilter && (
          <div className="relative group">
            <Users className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground z-10 pointer-events-none group-focus-within:text-primary transition-colors" />
            <Select
              value={filters.agentFilter}
              onValueChange={(value: string) => handleAgentFilterChange(value)}
            >
              <SelectTrigger className="pl-10 hover:border-primary/50 transition-all">
                <SelectValue placeholder="Select Agent" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">👥 All Agents</SelectItem>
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
          <div className="relative group">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground z-10 pointer-events-none group-focus-within:text-primary transition-colors" />
            <Select
              value={filters.statusFilter}
              onValueChange={(value: string) => handleStatusFilterChange(value)}
            >
              <SelectTrigger className="pl-10 hover:border-primary/50 transition-all">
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
