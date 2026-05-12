import { memo } from "react";
import { Filter, Calendar, ChevronDown, ChevronUp, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SearchFilter } from "@/components/admin/SearchFilter";

interface MyEntriesFiltersProps {
  search: string;
  onSearchChange: (value: string) => void;
  statusFilter: string;
  onStatusFilterChange: (value: string) => void;
  startDate: string;
  onStartDateChange: (value: string) => void;
  endDate: string;
  onEndDateChange: (value: string) => void;
  filtersCollapsed: boolean;
  onToggleFilters: () => void;
  onReset: () => void;
  canExport: boolean;
  onExport: () => void;
}

function MyEntriesFilters({
  search,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  startDate,
  onStartDateChange,
  endDate,
  onEndDateChange,
  filtersCollapsed,
  onToggleFilters,
  onReset,
  canExport,
  onExport,
}: MyEntriesFiltersProps) {
  const hasActiveFilters = search || statusFilter || startDate || endDate;
  const activeFilterCount = [search, statusFilter, startDate, endDate].filter(Boolean).length;

  return (
    <div className="bg-gradient-to-r from-muted/30 via-muted/20 to-transparent border rounded-2xl shadow-lg">
      {/* Collapsible Header Button */}
      <button
        onClick={onToggleFilters}
        className="w-full flex items-center justify-between p-4 sm:p-6 hover:bg-muted/50 transition-colors rounded-t-2xl focus:outline-none"
      >
        <div className="flex items-center gap-3">
          <div className="p-2 bg-gradient-to-br from-primary/20 to-primary/10 rounded-xl">
            <Filter className="w-5 h-5 text-primary" />
          </div>
          <div className="text-left">
            <h3 className="text-lg font-semibold text-foreground">
              Filters & Search
            </h3>
            <p className="text-xs text-muted-foreground">
              {hasActiveFilters
                ? `${activeFilterCount} filters active`
                : "No filters applied"}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {hasActiveFilters && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onReset();
              }}
              className="text-xs text-muted-foreground hover:text-foreground px-2 py-1 rounded-md border border-border hover:bg-muted transition-colors"
            >
              Clear All
            </button>
          )}
          <div className="p-1 rounded-md hover:bg-muted transition-colors">
            {filtersCollapsed ? (
              <ChevronDown className="w-5 h-5 text-muted-foreground" />
            ) : (
              <ChevronUp className="w-5 h-5 text-muted-foreground" />
            )}
          </div>
        </div>
      </button>

      {/* Filter Content */}
      <div
        className={`transition-all duration-300 ease-in-out ${
          filtersCollapsed
            ? "max-h-0 overflow-hidden"
            : "max-h-[1000px] overflow-visible"
        }`}
      >
        <div className="px-4 sm:px-6 pb-4 sm:pb-6" tabIndex={-1}>
          {/* Filters */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Search */}
            <SearchFilter
              value={search}
              onSearchChange={onSearchChange}
            />

            {/* Status Filter */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                <Filter className="w-3.5 h-3.5" />
                Status
              </label>
              <div className="relative group">
                <select
                  value={statusFilter}
                  onChange={(e) => onStatusFilterChange(e.target.value)}
                  className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-background hover:border-primary/50 focus:border-primary transition-all appearance-none bg-[url('data:image/svg+xml,%3csvg xmlns=\'http://www.w3.org/2000/svg\' fill=\'none\' viewBox=\'0 0 20 20\'%3e%3cpath stroke=\'%236b7280\' stroke-linecap=\'round\' stroke-linejoin=\'round\' stroke-width=\'1.5\' d=\'M6 8l4 4 4-4\'/%3e%3c/svg%3e')] bg-no-repeat bg-right pr-10"
                >
                  <option value="">All Status</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
            </div>

            {/* Start Date */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                Start Date
              </label>
              <div className="relative group">
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => onStartDateChange(e.target.value)}
                  max={endDate || new Date().toISOString().split("T")[0]}
                  className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-background hover:border-primary/50 focus:border-primary transition-all"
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
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => onEndDateChange(e.target.value)}
                  max={new Date().toISOString().split("T")[0]}
                  min={startDate || ""}
                  className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-background hover:border-primary/50 focus:border-primary transition-all"
                />
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            {canExport && (
              <Button
                onClick={onExport}
                variant="outline"
                size="sm"
                className="gap-2 bg-gradient-to-r from-emerald-50 to-teal-50 border-emerald-200 hover:text-emerald-600 text-emerald-700 hover:shadow-md transition-all"
              >
                <Download className="h-4 w-4" />
                Export CSV
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default memo(MyEntriesFilters);
