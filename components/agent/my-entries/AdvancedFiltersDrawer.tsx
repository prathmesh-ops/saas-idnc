import { memo } from "react";
import { X, SlidersHorizontal, Phone, User, FileSpreadsheet, TrendingUp, ChevronRight, Save } from "lucide-react";
import { Button } from "@/components/ui/button";

interface AdvancedFilters {
  phoneNumber: string;
  nameContains: string;
  remarksContains: string;
  createdBy: string;
  sortBy: string;
  sortOrder: "asc" | "desc";
  entriesPerPage: number;
}

interface AdvancedFiltersDrawerProps {
  isOpen: boolean;
  filters: AdvancedFilters;
  onFilterChange: (filters: AdvancedFilters) => void;
  onClose: () => void;
  onApply: () => void;
  onReset: () => void;
}

function AdvancedFiltersDrawer({
  isOpen,
  filters,
  onFilterChange,
  onClose,
  onApply,
  onReset,
}: AdvancedFiltersDrawerProps) {
  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
        onClick={onClose}
      />

      {/* Drawer */}
      <div className="fixed right-0 top-0 h-full w-96 bg-card border-l shadow-2xl z-50 transform transition-transform duration-300 ease-in-out">
        <div className="h-full flex flex-col">
          {/* Header */}
          <div className="p-6 border-b bg-gradient-to-r from-primary/5 to-transparent">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary/10 rounded-xl">
                  <SlidersHorizontal className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-foreground">
                    Advanced Filters
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Fine-tune your search
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-muted rounded-lg transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {/* Phone Number Filter */}
            <div>
              <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-foreground">
                <Phone className="h-4 w-4 text-primary" />
                Phone Number
              </label>
              <input
                type="text"
                placeholder="Search phone numbers..."
                value={filters.phoneNumber}
                onChange={(e) =>
                  onFilterChange({ ...filters, phoneNumber: e.target.value })
                }
                className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-background"
              />
            </div>

            {/* Name Contains Filter */}
            <div>
              <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-foreground">
                <User className="h-4 w-4 text-primary" />
                Name Contains
              </label>
              <input
                type="text"
                placeholder="Search in names..."
                value={filters.nameContains}
                onChange={(e) =>
                  onFilterChange({ ...filters, nameContains: e.target.value })
                }
                className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-background"
              />
            </div>

            {/* Remarks Contains Filter */}
            <div>
              <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-foreground">
                <FileSpreadsheet className="h-4 w-4 text-primary" />
                Remarks Contains
              </label>
              <textarea
                placeholder="Search in remarks..."
                value={filters.remarksContains}
                onChange={(e) =>
                  onFilterChange({ ...filters, remarksContains: e.target.value })
                }
                rows={3}
                className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-background resize-none"
              />
            </div>

            {/* Sort Options */}
            <div>
              <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-foreground">
                <TrendingUp className="h-4 w-4 text-primary" />
                Sort By
              </label>
              <select
                value={filters.sortBy}
                onChange={(e) =>
                  onFilterChange({ ...filters, sortBy: e.target.value })
                }
                className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-background"
              >
                <option value="created_at">Date Created</option>
                <option value="updated_at">Last Updated</option>
                <option value="consumer_first_name">First Name</option>
                <option value="consumer_last_name">Last Name</option>
                <option value="phone_1">Phone Number</option>
              </select>
            </div>

            {/* Sort Order */}
            <div>
              <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-foreground">
                <ChevronRight className="h-4 w-4 text-primary" />
                Sort Order
              </label>
              <div className="flex gap-2">
                <button
                  onClick={() =>
                    onFilterChange({ ...filters, sortOrder: "asc" })
                  }
                  className={`flex-1 px-4 py-2 rounded-lg border transition-colors ${
                    filters.sortOrder === "asc"
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-background hover:bg-muted border-border"
                  }`}
                >
                  Ascending
                </button>
                <button
                  onClick={() =>
                    onFilterChange({ ...filters, sortOrder: "desc" })
                  }
                  className={`flex-1 px-4 py-2 rounded-lg border transition-colors ${
                    filters.sortOrder === "desc"
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-background hover:bg-muted border-border"
                  }`}
                >
                  Descending
                </button>
              </div>
            </div>

            {/* Entries Per Page */}
            <div>
              <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-foreground">
                <FileSpreadsheet className="h-4 w-4 text-primary" />
                Entries Per Page
              </label>
              <select
                value={filters.entriesPerPage}
                onChange={(e) =>
                  onFilterChange({
                    ...filters,
                    entriesPerPage: parseInt(e.target.value),
                  })
                }
                className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-background"
              >
                <option value={5}>5 entries</option>
                <option value={10}>10 entries</option>
                <option value={25}>25 entries</option>
                <option value={50}>50 entries</option>
                <option value={100}>100 entries</option>
              </select>
            </div>
          </div>

          {/* Footer */}
          <div className="p-6 border-t bg-gradient-to-r from-muted/30 to-transparent">
            <div className="flex gap-3">
              <Button
                onClick={() => {
                  onFilterChange({
                    phoneNumber: "",
                    nameContains: "",
                    remarksContains: "",
                    createdBy: "",
                    sortBy: "created_at",
                    sortOrder: "desc",
                    entriesPerPage: 10,
                  });
                  onClose();
                }}
                variant="outline"
                className="flex-1"
              >
                Reset All
              </Button>
              <Button
                onClick={() => {
                  onClose();
                  onApply();
                }}
                className="flex-1 bg-gradient-to-r from-primary to-primary/80"
              >
                <Save className="h-4 w-4 mr-2" />
                Apply Filters
              </Button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default memo(AdvancedFiltersDrawer);
