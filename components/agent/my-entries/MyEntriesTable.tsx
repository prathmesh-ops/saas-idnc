import { memo } from "react";
import {
  Phone,
  User,
  Calendar,
  Eye,
  Edit,
  Trash2,
  AlertCircle,
  Clock,
  ChevronLeft,
  ChevronRight,
  FileSpreadsheet,
} from "lucide-react";
import { DNCEntry } from "@/types/dnc";

interface MyEntriesTableProps {
  entries: DNCEntry[];
  loading: boolean;
  search: string;
  statusFilter: string;
  currentPage: number;
  itemsPerPage: number;
  totalEntries: number;
  totalPages: number;
  canViewAll: boolean;
  canUpdate: boolean;
  canDelete: boolean;
  canViewOwn: boolean;
  onViewEntry: (entry: DNCEntry) => void;
  onEditEntry: (entry: DNCEntry) => void;
  onDeleteEntry: (id: string) => void;
  onPageChange: (page: number) => void;
  onFirstPage: () => void;
  onLastPage: () => void;
  onAddEntry: () => void;
}

function MyEntriesTable({
  entries,
  loading,
  search,
  statusFilter,
  currentPage,
  itemsPerPage,
  totalEntries,
  totalPages,
  canViewAll,
  canUpdate,
  canDelete,
  canViewOwn,
  onViewEntry,
  onEditEntry,
  onDeleteEntry,
  onPageChange,
  onFirstPage,
  onLastPage,
  onAddEntry,
}: MyEntriesTableProps) {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();

    const dateOnly = new Date(
      date.getFullYear(),
      date.getMonth(),
      date.getDate()
    );
    const nowOnly = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    const diffTime = nowOnly.getTime() - dateOnly.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return "Today";
    if (diffDays === 1) return "Yesterday";
    if (diffDays < 7) return `${diffDays} days ago`;
    return date.toLocaleDateString();
  };

  const getPageNumbers = () => {
    const pages = [];
    const maxPagesToShow = 5;

    if (totalPages <= maxPagesToShow) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      if (currentPage <= 3) {
        for (let i = 1; i <= 4; i++) pages.push(i);
        pages.push("...");
        pages.push(totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push(1);
        pages.push("...");
        for (let i = totalPages - 3; i <= totalPages; i++) pages.push(i);
      } else {
        pages.push(1);
        pages.push("...");
        for (let i = currentPage - 1; i <= currentPage + 1; i++) pages.push(i);
        pages.push("...");
        pages.push(totalPages);
      }
    }
    return pages;
  };

  return (
    <>
      {/* Entries Table - Modern Design */}
      <div className="bg-card border rounded-2xl shadow-sm overflow-hidden">
        <div className="p-6 border-b bg-gradient-to-r from-muted/30 to-transparent flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-xl">
              <FileSpreadsheet className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h3 className="font-bold text-lg">All Entries</h3>
              <p className="text-xs text-muted-foreground">
                {entries.length} total entries
              </p>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading entries...</p>
          </div>
        ) : entries.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground mb-4">
              {search || statusFilter !== "All Status"
                ? "No entries match your filters"
                : "You haven't added any entries yet"}
            </p>
            {!search && statusFilter === "All Status" && (
              <button
                onClick={onAddEntry}
                className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
              >
                Add Your First Entry
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gradient-to-r from-muted to-muted/50 border-b">
                  <th className="text-left p-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Contact Number
                  </th>
                  <th className="text-left p-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Name
                  </th>
                  <th className="text-left p-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Date Added
                  </th>
                  <th className="text-center p-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Status
                  </th>
                  <th className="text-center p-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {entries.map((entry: any) => (
                  <tr
                    key={entry.id}
                    className="border-b last:border-0 hover:bg-primary/5 transition-all duration-200 group"
                  >
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-500/20 to-cyan-500/20 rounded-xl flex items-center justify-center shadow-sm">
                          <Phone className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                          <p className="font-mono text-sm font-semibold text-foreground">
                            {entry.phone_1}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Primary contact
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-gradient-to-br from-primary/20 to-primary/10 rounded-full flex items-center justify-center shadow-sm">
                          <span className="text-primary font-bold text-sm">
                            {entry.consumer_first_name?.charAt(0)}
                            {entry.consumer_last_name?.charAt(0)}
                          </span>
                        </div>
                        <div>
                          <p className="font-semibold text-foreground">
                            {entry.consumer_first_name}{" "}
                            {entry.consumer_last_name}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            ID: {entry.id?.slice(0, 8)}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-3.5 h-3.5 text-muted-foreground" />
                        <span className="text-sm text-muted-foreground">
                          {formatDate(entry.updated_at)}
                        </span>
                      </div>
                    </td>
                    <td className="p-4 text-center">
                      {entry.deactivation_request_status === "pending" ? (
                        <div className="flex flex-col items-center gap-2">
                          <span className="inline-flex items-center gap-1.5 uppercase px-3 py-1.5 rounded-full text-xs font-bold bg-amber-500 text-white border-2 border-amber-600 shadow-sm">
                            <Clock className="w-1.5 h-1.5" />
                            PENDING DEACTIVATION
                          </span>
                          <span className="text-xs text-gray-500">Admin reviewing</span>
                        </div>
                      ) : entry.status === "active" ? (
                        <div className="flex flex-col items-center gap-2">
                          <span className="inline-flex items-center gap-1.5 uppercase px-3 py-1.5 rounded-full text-xs font-bold bg-red-500 text-white border-2 border-red-600 shadow-sm">
                            <AlertCircle className="w-1.5 h-1.5" />
                            DO NOT CALL
                          </span>
                          <span className="text-xs text-gray-500">IDNC Entry</span>
                        </div>
                      ) : entry.status === "inactive" ? (
                        <span className="inline-flex items-center gap-1.5 uppercase px-3 py-1.5 rounded-full text-xs font-semibold shadow-sm bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400">
                          <div className="w-1.5 h-1.5 rounded-full bg-amber-500"></div>
                          INACTIVE
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 uppercase px-3 py-1.5 rounded-full text-xs font-semibold shadow-sm bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400">
                          <div className="w-1.5 h-1.5 rounded-full bg-gray-500"></div>
                          {entry.status}
                        </span>
                      )}
                    </td>
                    <td className="p-4">
                      <div className="flex items-center justify-center gap-1">
                        {(canViewAll || canViewOwn) && (
                          <button
                            onClick={() => onViewEntry(entry)}
                            className="p-2 hover:bg-blue-100 dark:hover:bg-blue-900/30 rounded-lg transition-all duration-200 group/btn"
                            title="View Details"
                          >
                            <Eye className="w-4 h-4 text-blue-600 group-hover/btn:scale-110 transition-transform" />
                          </button>
                        )}
                        {canUpdate && (
                          <button
                            onClick={() => onEditEntry(entry)}
                            className="p-2 hover:bg-emerald-100 dark:hover:bg-emerald-900/30 rounded-lg transition-all duration-200 group/btn"
                            title="Edit Entry"
                          >
                            <Edit className="w-4 h-4 text-emerald-600 group-hover/btn:scale-110 transition-transform" />
                          </button>
                        )}
                        {entry.status === "active" && canDelete && (
                          <button
                            onClick={() => onDeleteEntry(entry.id)}
                            className="p-2 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-lg transition-all duration-200 group/btn"
                            title="Delete Entry"
                          >
                            <Trash2 className="w-4 h-4 text-red-600 group-hover/btn:scale-110 transition-transform" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="bg-card border rounded-2xl shadow-sm p-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-sm text-muted-foreground">
              Showing {(currentPage - 1) * itemsPerPage + 1} to{" "}
              {Math.min(currentPage * itemsPerPage, totalEntries)} of{" "}
              {totalEntries} entries
            </p>

            <div className="flex items-center gap-2">
              {/* First Page */}
              <button
                onClick={() => onPageChange(1)}
                disabled={currentPage === 1}
                className="px-3 py-2 rounded-lg border font-medium text-sm hover:bg-muted transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                First
              </button>

              {/* Previous */}
              <button
                onClick={() => onPageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="p-2 rounded-lg border hover:bg-muted transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              {/* Page Numbers */}
              <div className="hidden sm:flex items-center gap-1">
                {getPageNumbers().map((page, index) =>
                  page === "..." ? (
                    <span
                      key={`ellipsis-${index}`}
                      className="px-3 py-2 text-muted-foreground"
                    >
                      ...
                    </span>
                  ) : (
                    <button
                      key={page}
                      onClick={() => onPageChange(page as number)}
                      className={`px-4 py-2 rounded-lg font-medium text-sm transition-all duration-200 ${
                        currentPage === page
                          ? "bg-primary text-primary-foreground shadow-md scale-105"
                          : "border hover:bg-muted hover:scale-105"
                      }`}
                    >
                      {page}
                    </button>
                  )
                )}
              </div>

              {/* Mobile Page Indicator */}
              <div className="sm:hidden px-4 py-2 bg-muted rounded-lg font-medium text-sm">
                {currentPage} / {totalPages}
              </div>

              {/* Next */}
              <button
                onClick={() => onPageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="p-2 rounded-lg border hover:bg-muted transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronRight className="w-4 h-4" />
              </button>

              {/* Last Page */}
              <button
                onClick={onLastPage}
                disabled={currentPage === totalPages}
                className="px-3 py-2 rounded-lg border font-medium text-sm hover:bg-muted transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Last
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default memo(MyEntriesTable);
