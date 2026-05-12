"use client";

import { useState, memo, useEffect } from "react";
import { useDebounce } from "@/hooks/useDebounce";
import { Search, Calendar, Users, Filter, AlertCircle, Activity, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { normalizePhoneNumber, isPhoneNumberSearch } from "@/lib/utils/phoneNormalization";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { SearchFilter } from "@/components/admin/SearchFilter";

export interface GlobalFilterState {
  search?: string;
  dateRange?: "today" | "7days" | "30days" | "90days" | "all";
  startDate?: string;
  endDate?: string;
  agentFilter?: string;
  statusFilter?: string;
  activityType?: string; // For activity types (create, update, delete, etc.)
}

interface GlobalFilterProps {
  filters: GlobalFilterState;
  onFiltersChange: (filters: GlobalFilterState) => void;
  availableAgents?: Array<{ id: string; name: string }>;
  showAgentFilter?: boolean;
  showDateFilter?: boolean;
  showStatusFilter?: boolean;
  showActivityTypeFilter?: boolean;
  statusOptions?: Array<{ value: string; label: string }>;
  activityTypeOptions?: Array<{ value: string; label: string }>;
  statusFilterLabel?: string;
  activityTypeFilterLabel?: string;
  autoFocus?: boolean;
  hideHeader?: boolean;
}

export const GlobalFilter = memo(function GlobalFilter({
  filters,
  onFiltersChange,
  availableAgents = [],
  showAgentFilter = true,
  showDateFilter = true,
  showStatusFilter = true,
  showActivityTypeFilter = true,
  statusOptions = [
    { value: "all", label: "ALL STATUS" },
    { value: "active", label: "ACTIVE" },
    { value: "inactive", label: "INACTIVE" },
  ],
  activityTypeOptions = [
    { value: "all", label: "All Types" },
    { value: "create", label: "Create" },
    { value: "update", label: "Update" },
    { value: "delete", label: "Delete" },
    { value: "verify", label: "Verify" },
    { value: "compliance", label: "Compliance" },
    { value: "login", label: "Login" },
    { value: "logout", label: "Logout" },
  ],
  statusFilterLabel = "Status",
  activityTypeFilterLabel = "Activity Type",
  autoFocus = true,
  hideHeader = false,
}: GlobalFilterProps) {
  const [dateError, setDateError] = useState<string>("");
  const [localSearchValue, setLocalSearchValue] = useState(filters.search || "");
  const debouncedSearchValue = useDebounce(localSearchValue, 500);

  // Sync local search value when filters.search changes from outside
  useEffect(() => {
    setLocalSearchValue(filters.search || "");
  }, [filters.search]);

  // Update filters when debounced value changes
  useEffect(() => {
    let processedValue = debouncedSearchValue;
    if (debouncedSearchValue && isPhoneNumberSearch(debouncedSearchValue)) {
      processedValue = normalizePhoneNumber(debouncedSearchValue);
    }
    onFiltersChange({ ...filters, search: processedValue });
  }, [debouncedSearchValue, filters, onFiltersChange]);

  const handleSearchChange = (value: string) => {
    setLocalSearchValue(value);
  };

  // Enhanced search validation to allow phone numbers
  const isValidSearchInput = (value: string) => {
    // Allow letters, numbers, email format, phone numbers (with or without formatting), and basic search characters
    const phonePattern = /^[\d\s\-\(\)+]+$/;
    const emailPattern = /^[\w\.-]+@[\w\.-]+\.[a-zA-Z]{2,}$/;
    const namePattern = /^[a-zA-Z\s\-\.']+$/;
    const generalPattern = /^[\w\s\-\.@]+$/;

    // For phone numbers, also accept plain digits (without hyphens)
    const plainDigitsPattern = /^[\d]+$/;

    return value === '' ||
      phonePattern.test(value) ||
      plainDigitsPattern.test(value) ||
      emailPattern.test(value) ||
      namePattern.test(value) ||
      generalPattern.test(value);
  };

  const handleStartDateChange = (value: string) => {
    // If end date is set and new start date is greater than end date, clear end date
    if (filters.endDate && value && new Date(value) > new Date(filters.endDate)) {
      onFiltersChange({ ...filters, startDate: value, endDate: "" });
      setDateError("Start date cannot be after end date. End date has been cleared.");
      setTimeout(() => setDateError(""), 3000);
    } else {
      onFiltersChange({ ...filters, startDate: value });
      setDateError("");
    }
  };

  const handleEndDateChange = (value: string) => {
    // Validate that end date is not before start date
    if (filters.startDate && value && new Date(value) < new Date(filters.startDate)) {
      setDateError("End date cannot be before start date.");
      setTimeout(() => setDateError(""), 3000);
      // Don't allow invalid date range
      return;
    }
    onFiltersChange({ ...filters, endDate: value });
    setDateError("");
  };

  const handleAgentFilterChange = (value: string) => {
    onFiltersChange({ ...filters, agentFilter: value });
  };

  const handleStatusFilterChange = (value: string) => {
    onFiltersChange({ ...filters, statusFilter: value });
  };

  const handleActivityTypeFilterChange = (value: string) => {
    onFiltersChange({ ...filters, activityType: value });
  };

  const handleDateRangeChange = (value: string) => {
    setDateError("");
    //@ts-ignore
    onFiltersChange({ ...filters, dateRange: value, startDate: "", endDate: "" });
  };

  const handleReset = () => {
    setDateError("");
    onFiltersChange({
      search: "",
      startDate: "",
      endDate: "",
      agentFilter: "all",
      statusFilter: "all",
      activityType: "all",
    });
  };

  return (
    <div className="bg-gradient-to-r from-muted/30 via-muted/20 to-transparent border rounded-2xl p-6 shadow-lg space-y-4">
      {/* Header */}
      {!hideHeader && (
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-400/10 rounded-xl">
              <Filter className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <h3 className="font-semibold text-lg text-foreground">Filters & Search</h3>
              <p className="text-xs text-muted-foreground">Refine your results</p>
            </div>
          </div>
          <Button
            size="sm"
            onClick={handleReset}
            className="text-muted-foreground border border-blue-400 bg-blue-400/10 hover:text-blue-400 hover:bg-blue-400/10 transition-all"
          >
            Reset
            <X className="w-4 h-4 mr-1" />
          </Button>
        </div>
      )}

      {/* Error Message */}
      {dateError && (
        <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
          <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0" />
          <span className="text-sm text-red-700">{dateError}</span>
        </div>
      )}

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Search */}
        <SearchFilter
          value={localSearchValue}
          onSearchChange={handleSearchChange}
        />

        {showDateFilter && (
          <>
            {/* Start Date */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                Start Date
              </label>
              <div className="relative group">
                <Input
                  type="date"
                  value={filters.startDate || ""}
                  onChange={(e) => handleStartDateChange(e.target.value)}
                  max={new Date().toISOString().split("T")[0] && filters.endDate}
                  placeholder="Start Date"
                  className="bg-background hover:border-primary/50 focus:border-primary transition-all"
                />
              </div>
            </div>

            {/* End Date */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                End Date
              </label>
              <div className="relative group">
                <Input
                  type="date"
                  value={filters.endDate || ""}
                  onChange={(e) => handleEndDateChange(e.target.value)}
                  max={new Date().toISOString().split("T")[0]}
                  min={filters.startDate || ""}
                  placeholder="End Date"
                  className="bg-background hover:border-primary/50 focus:border-primary transition-all"
                />
              </div>
            </div>
          </>
        )}

        {/* Agent Filter */}
        {showAgentFilter && (
          <div className="space-y-2">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5" />
              Agent
            </label>
            <div className="relative group">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-full justify-start hover:border-primary/50 transition-all"
                  >
                    <Users className="w-4 h-4 mr-2 text-muted-foreground" />
                    {filters.agentFilter === "all" || !filters.agentFilter
                      ? "👥 All Agents"
                      : availableAgents.find(a => a.id === filters.agentFilter)?.name || "Select Agent"}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56">
                  <DropdownMenuItem
                    onClick={() => handleAgentFilterChange("all")}
                    className={filters.agentFilter === "all" ? "bg-accent" : ""}
                  >
                    👥 All Agents
                  </DropdownMenuItem>
                  {availableAgents.map((agent) => (
                    <DropdownMenuItem
                      key={agent.id}
                      onClick={() => handleAgentFilterChange(agent.id)}
                      className={filters.agentFilter === agent.id ? "bg-accent" : ""}
                    >
                      {agent.name}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        )}

        {/* Status Filter */}
        {showStatusFilter && (
          <div className="space-y-2">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
              <Filter className="w-3.5 h-3.5" />
              {statusFilterLabel}
            </label>
            <div className="relative group">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-full justify-start hover:border-primary/50 transition-all"
                  >
                    <Filter className="w-4 h-4 mr-2 text-muted-foreground" />
                    {filters.statusFilter === "all" || !filters.statusFilter
                      ? `Select ${statusFilterLabel}`
                      : statusOptions.find(s => s.value === filters.statusFilter)?.label || `Select ${statusFilterLabel}`}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56">
                  {statusOptions.map((option) => (
                    <DropdownMenuItem
                      key={option.value}
                      onClick={() => handleStatusFilterChange(option.value)}
                      className={filters.statusFilter === option.value ? "bg-accent" : ""}
                    >
                      {option.label}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        )}

        {/* Activity Type Filter */}
        {showActivityTypeFilter && (
          <div className="space-y-2">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5" />
              {activityTypeFilterLabel}
            </label>
            <div className="relative group">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-full justify-start hover:border-primary/50 transition-all"
                  >
                    <Activity className="w-4 h-4 mr-2 text-muted-foreground" />
                    {filters.activityType === "all" || !filters.activityType
                      ? `Select ${activityTypeFilterLabel}`
                      : activityTypeOptions.find(a => a.value === filters.activityType)?.label || `Select ${activityTypeFilterLabel}`}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56">
                  {activityTypeOptions.map((option) => (
                    <DropdownMenuItem
                      key={option.value}
                      onClick={() => handleActivityTypeFilterChange(option.value)}
                      className={filters.activityType === option.value ? "bg-accent" : ""}
                    >
                      {option.label}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        )}
      </div>
    </div>
  );
});
