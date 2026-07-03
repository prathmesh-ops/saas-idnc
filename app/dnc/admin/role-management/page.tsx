"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "react-toastify";
import {
  UserPlus,
  Shield,
  Settings,
  Trash2,
  Edit,
  Plus,
  Search,
  ChevronLeft,
  ChevronRight,
  MoreVertical,
  Eye,
  EyeOff,
  Key,
  UserCheck,
  UserX,
  AlertCircle,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import permissionService from "@/services/permissionService";
import { AdminPageLoader } from "@/components/admin/AdminPageLoader";
import subAdminService from "@/services/subAdminService";
import {
  Role,
  PermissionModule,
  SubAdmin,
  SubAdminListParams,
} from "@/types/permissions";
import Link from "next/link";
import RightSidebar from "@/components/admin/RightSidebar";
import DeleteConfirmModal from "@/components/admin/DeleteConfirmModal";
import { UserAvatar } from "@/components/common/UserAvatar";

export default function RoleManagementPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [roles, setRoles] = useState<Role[]>([]);
  const [modules, setModules] = useState<PermissionModule[]>([]);
  const [subAdmins, setSubAdmins] = useState<SubAdmin[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchLoading, setSearchLoading] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);

  // Modal and Sidebar states
  const [selectedSubAdmin, setSelectedSubAdmin] = useState<SubAdmin | null>(
    null
  );
  const [isRightSidebarOpen, setIsRightSidebarOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
  const [statusAction, setStatusAction] = useState<'activate' | 'deactivate'>('activate');
  const [sidebarMode, setSidebarMode] = useState<"view" | "edit" | null>(null);
  const getUserRole = () => {
    if (typeof window !== 'undefined' && localStorage.getItem('user')) {
      const user = JSON.parse(localStorage.getItem('user')!);
      return user.role_code || user.role_name || '';
    }
    return '';
  };
  const userRole = getUserRole();
  const isOrgAdmin = userRole === 'organization_admin';
  // Pagination and filtering state
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    itemsPerPage: 10,
    hasNext: false,
    hasPrev: false,
  });
  const [filters, setFilters] = useState<SubAdminListParams>({
    page: 1,
    limit: 10,
    search: "",
    status: undefined,
    sort_by: "created_at",
    sort_order: "desc",
  });
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState<"roles" | "subadmins">(
    "subadmins"
  );
  const [mounted, setMounted] = useState(false);

  const loadRoles = useCallback(async () => {
    try {
      setLoading(true);
      const [rolesRes, modulesRes] = await Promise.all([
        permissionService.getAllRoles(),
        permissionService.getPermissionModules(),
      ]);

      setRoles(rolesRes);
      setModules(modulesRes);
    } catch (error: any) {
      toast.error(error.message || "Failed to load role data");
    } finally {
      setLoading(false);
    }
  }, []);

  const loadSubAdmins = useCallback(async (isSearch = false) => {
    try {
      if (isSearch) {
        setSearchLoading(true);
      } else {
        setLoading(true);
      }
      const response = await subAdminService.getSubAdmins(filters);
      console.log("Sub-admins response:", response);
      setSubAdmins(response?.data || []);
      setPagination(
        response?.pagination || {
          currentPage: 1,
          totalPages: 1,
          totalItems: 0,
          itemsPerPage: 10,
          hasNext: false,
          hasPrev: false,
        }
      );
    } catch (error: any) {
      console.error("Load sub-admins error:", error);
      toast.error(error.message || "Failed to load sub-admins");
      setSubAdmins([]);
    } finally {
      if (isSearch) {
        setSearchLoading(false);
      } else {
        setLoading(false);
      }
    }
  }, [filters]);

  // Defer useSearchParams usage to avoid SSR context issues
  useEffect(() => {
    setMounted(true);
  }, []);

  // Load data based on active tab
  useEffect(() => {
    if (!mounted) return;
    
    if (activeTab === "roles") {
      loadRoles();
    } else {
      loadSubAdmins();
    }
  }, [activeTab, mounted, loadRoles, loadSubAdmins]);

  // Add effect to handle URL tab parameter
  useEffect(() => {
    if (!mounted) return;
    
    const tab = searchParams.get('tab');
    if (tab === 'roles' || tab === 'subadmins') {
      setActiveTab(tab);
    }
  }, [searchParams, mounted]);

  // Add effect to reload sub-admins when filters change
  useEffect(() => {
    if (!mounted) return;
    
    if (activeTab === "subadmins") {
      loadSubAdmins();
    }
  }, [filters, mounted, activeTab, loadSubAdmins]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      // No timeout to cleanup anymore
    };
  }, []);

  // Don't render until mounted to avoid SSR issues
  if (!mounted) {
    return <AdminPageLoader message="Loading role management..." />;
  }

  const handleManagePermissions = (role: Role) => {
    router.push(`/dnc/admin/role-management/permissions/${role.id}`);
  };

  const handleSearch = (value: string) => {
    setSearchTerm(value);
    // Only update search term, no API call until Enter is pressed
  };

  const handleSearchKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      // Trigger API call only on Enter
      setFilters((prev) => ({ ...prev, search: searchTerm, page: 1 }));
    }
  };

  const handlePageChange = (page: number) => {
    setFilters((prev) => ({ ...prev, page }));
    // The useEffect will handle reloading data
  };

  const handleStatusFilter = (
    status: "active" | "inactive" | "suspended" | undefined
  ) => {
    setFilters((prev) => ({ ...prev, status, page: 1 }));
    // The useEffect will handle reloading data
  };

  // Smart pagination logic
  const getVisiblePages = () => {
    const { currentPage, totalPages } = pagination;

    // Guard against invalid pagination values
    if (!totalPages || totalPages < 1 || !currentPage || currentPage < 1) {
      return [];
    }

    const maxVisiblePages = 5;

    const pages = [];
    const halfVisible = Math.floor(maxVisiblePages / 2);

    if (currentPage <= halfVisible + 1) {
      // Show first pages + ellipsis + last page
      for (let i = 1; i <= maxVisiblePages - 1; i++) {
        pages.push(i);
      }
      pages.push("...");
      pages.push(totalPages);
    } else if (currentPage >= totalPages - halfVisible) {
      // Show first page + ellipsis + last pages
      pages.push(1);
      pages.push("...");
      for (let i = totalPages - maxVisiblePages + 2; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      // Show first page + ellipsis + current pages + ellipsis + last page
      pages.push(1);
      pages.push("...");
      for (let i = currentPage - 1; i <= currentPage + 1; i++) {
        pages.push(i);
      }
      pages.push("...");
      pages.push(totalPages);
    }

    return pages;
  };

  const handleSort = (sortBy: "created_at" | "last_name" | "email") => {
    setFilters((prev) => ({
      ...prev,
      sort_by: sortBy,
      sort_order:
        prev.sort_by === sortBy && prev.sort_order === "desc" ? "asc" : "desc",
      page: 1,
    }));
    // The useEffect will handle reloading data
  };

  const handleOpenStatusModal = (subAdmin: SubAdmin) => {
    setSelectedSubAdmin(subAdmin);
    setStatusAction(subAdmin.is_active ? 'deactivate' : 'activate');
    setIsStatusModalOpen(true);
  };

  const handleCloseStatusModal = () => {
    setIsStatusModalOpen(false);
    setSelectedSubAdmin(null);
  };

  const handleConfirmStatusChange = async () => {
    if (!selectedSubAdmin) return;

    try {
      const newStatus = selectedSubAdmin.is_active ? "inactive" : "active";
      await subAdminService.toggleSubAdminStatus(selectedSubAdmin.id, newStatus);
      toast.success(`Sub-admin ${newStatus === 'active' ? 'activated' : 'deactivated'} successfully!`);
      loadSubAdmins();
      handleCloseStatusModal();
    } catch (error: any) {
      toast.error(error.message || "Failed to update status");
    }
  };

  const handleDelete = async (id: number) => {
    if (
      !confirm(
        "Are you sure you want to delete this sub-admin? This action cannot be undone."
      )
    ) {
      return;
    }

    try {
      await subAdminService.deleteSubAdmin(id);
      toast.success("Sub-admin deleted successfully");
      loadSubAdmins();
    } catch (error: any) {
      toast.error(error.message || "Failed to delete sub-admin");
    }
  };

  // Modal and Sidebar handlers
  const handleOpenSidebar = (
    subAdmin: SubAdmin,
    mode: "view" | "edit"
  ) => {
    setSelectedSubAdmin(subAdmin);
    setSidebarMode(mode);
    setIsRightSidebarOpen(true);
  };

  const handleCloseSidebar = () => {
    setIsRightSidebarOpen(false);
    setSelectedSubAdmin(null);
    setSidebarMode(null)
  };

  const handleOpenDeleteModal = (subAdmin: SubAdmin) => {
    setSelectedSubAdmin(subAdmin);
    setIsDeleteModalOpen(true);
  };

  const handleCloseDeleteModal = () => {
    setIsDeleteModalOpen(false);
    setSelectedSubAdmin(null);
  };

  const handleSidebarDelete = (subAdmin: SubAdmin) => {
    handleOpenDeleteModal(subAdmin);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-800";
      case "inactive":
        return "bg-gray-100 text-gray-800";
      case "suspended":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };
  const safeSubAdmins = Array.isArray(subAdmins) ? subAdmins : [];
  console.log(safeSubAdmins,"safeSubAdmins")
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  if (loading) {
    return <AdminPageLoader message="Loading roles..." />;
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
          {/* Tabs */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200">
            <div className="border-b border-gray-200">
              <nav className="flex -mb-px">
                <button
                  onClick={() => setActiveTab("subadmins")}
                  className={`py-4 px-6 border-b-2 font-medium text-sm transition-colors ${activeTab === "subadmins"
                      ? "border-[#1F56A3] text-[#1F56A3]"
                      : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                    }`}
                >
                  Sub-Admins
                </button>
                {isOrgAdmin && <button
                  onClick={() => setActiveTab("roles")}
                  className={`py-4 px-6 border-b-2 font-medium text-sm transition-colors ${activeTab === "roles"
                      ? "border-[#1F56A3] text-[#1F56A3]"
                      : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                    }`}
                >
                  Roles & Permissions
                </button>}
              </nav>
            </div>
          </div>

          {/* Header Actions */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">
                  {activeTab === "subadmins"
                    ? "Sub-Admin Management"
                    : "Role Management"}
                </h2>
                <p className="text-gray-600 mt-1">
                  {activeTab === "subadmins"
                    ? "Manage sub-admin accounts and permissions"
                    : "Create sub-admins and configure role permissions"}
                </p>
              </div>

              {activeTab === "subadmins" ? (
                <Link href="/dnc/admin/role-management/add-subadmin">
                  <Button className="flex items-center gap-2 bg-gradient-to-r from-[#1F56A3] to-[#192B42]">
                    <UserPlus className="h-4 w-4" />
                    Add Sub-Admin
                  </Button>
                </Link>
              ) : null}
            </div>
          </div>

          {/* Content based on active tab */}
          {activeTab === "subadmins" ? (
            <>
              {/* Filters and Search */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex flex-col sm:flex-row gap-4">
                  {/* Search */}
                  <div className="flex-1">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <input
                        type="text"
                        placeholder="Search by name, email..."
                        value={searchTerm}
                        onChange={(e) => handleSearch(e.target.value)}
                        onKeyPress={handleSearchKeyPress}
                        className="w-full pl-10 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1F56A3] focus:border-transparent"
                      />
                      {searchLoading && (
                        <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-[#1F56A3]"></div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Status Filter */}
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleStatusFilter(undefined)}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${!filters.status
                          ? "bg-[#1F56A3] text-white"
                          : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                        }`}
                    >
                      All
                    </button>
                    <button
                      onClick={() => handleStatusFilter("active")}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${filters.status === "active"
                          ? "bg-green-100 text-green-800"
                          : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                        }`}
                    >
                      Active
                    </button>
                    <button
                      onClick={() => handleStatusFilter("inactive")}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${filters.status === "inactive"
                          ? "bg-gray-600 text-white"
                          : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                        }`}
                    >
                      Inactive
                    </button>
                    {/* <button
                      onClick={() => handleStatusFilter("suspended")}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${filters.status === "suspended"
                          ? "bg-red-100 text-red-800"
                          : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                        }`}
                    >
                      Suspended
                    </button> */}
                  </div>
                </div>
              </div>

              {/* Sub-Admins Table */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                {loading && !searchLoading ? (
                  <div className="flex items-center justify-center h-96">
                    <div className="text-center">
                      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#1F56A3] mx-auto mb-4"></div>
                      <p className="text-gray-600">Loading sub-admins...</p>
                    </div>
                  </div>
                ) : safeSubAdmins && safeSubAdmins?.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-96 text-center">
                    <div className="p-4 bg-gray-100 rounded-full mb-4">
                      <UserPlus className="h-8 w-8 text-gray-400" />
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">
                      {filters.search || filters.status
                        ? "No sub-admins found"
                        : "No sub-admins yet"}
                    </h3>
                    <p className="text-gray-600 mb-6">
                      {filters.search || filters.status
                        ? "Try adjusting your search or filters"
                        : "Get started by adding your first sub-admin"}
                    </p>
                    {!filters.search && !filters.status && (
                      <Link href="/dnc/admin/role-management/add-subadmin">
                        <Button className="flex items-center gap-2 bg-gradient-to-r from-[#1F56A3] to-[#192B42]">
                          <UserPlus className="h-4 w-4" />
                          Add Your First Sub-Admin
                        </Button>
                      </Link>
                    )}
                  </div>
                ) : (
                  <>
                    <div className="overflow-x-auto -mx-4 sm:mx-0">
                      <div className="inline-block min-w-full align-middle">
                        <table className="min-w-full">
                          <thead className="bg-gray-50 border-b border-gray-200">
                            <tr>
                              <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Name
                              </th>
                              <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden sm:table-cell">
                                Email
                              </th>
                                <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden md:table-cell">
                                  Organization
                                </th>
                                <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden md:table-cell">
                                  Status
                                </th>
                              <th
                                className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hidden md:table-cell"
                                onClick={() => handleSort("created_at")}
                              >
                                <div className="flex items-center gap-1">
                                  Created
                                  {filters.sort_by === "created_at" && (
                                    <span className="text-[#1F56A3]">
                                      {filters.sort_order === "asc" ? "↑" : "↓"}
                                    </span>
                                  )}
                                </div>
                              </th>
                              <th className="px-3 sm:px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Actions
                              </th>
                            </tr>
                          </thead>
                          <tbody className="bg-white divide-y divide-gray-200">
                            {safeSubAdmins?.map((subAdmin) => (
                              <tr key={subAdmin.id} className="hover:bg-gray-50">
                                <td className="px-6 py-4 whitespace-nowrap">
                                  <div className="flex items-center gap-3">
                                    <UserAvatar
                                      firstName={subAdmin.first_name}
                                      lastName={subAdmin.last_name}
                                      profilePicture={subAdmin.profile_picture}
                                      size="md"
                                    />
                                    <div>
                                      <div className="text-sm font-medium text-gray-900">
                                        {subAdmin.first_name} {subAdmin.last_name}
                                      </div>
                                      {subAdmin.phone && (
                                        <div className="text-xs text-gray-400">
                                          {subAdmin.phone}
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                </td>
                                <td>
                                  <div className="text-sm text-gray-500">
                                      {subAdmin.email}
                                    </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                  <div className="text-sm text-gray-900">
                                    {subAdmin.organization_name || "N/A"}
                                  </div>
                                  {subAdmin.organization_id && (
                                    <div className="text-xs text-gray-500 font-mono">
                                      ID: {subAdmin.organization_id}
                                    </div>
                                  )}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                  <div className="flex items-center gap-2 mt-1">
                                    {subAdmin.is_active !== undefined && (
                                      <span
                                        className={`inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium ${subAdmin.is_active
                                            ? "bg-green-100 text-green-800"
                                            : "bg-gray-100 text-gray-800"
                                          }`}
                                      >
                                        {subAdmin.is_active ? "Active" : "Inactive"}
                                      </span>
                                    )}
                                  </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {formatDate(subAdmin.created_at)}
                                </td>
                                <td className="px-3 sm:px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                  <div className="flex items-center justify-end gap-2">
                                    <Link
                                      href={`/dnc/admin/sub-admin-permissions/manage/${subAdmin.id}`}
                                      className="p-2 rounded-lg text-purple-600 hover:bg-purple-50 transition-colors"
                                      title="Manage Permissions"
                                    >
                                      <Key className="h-4 w-4" />
                                    </Link>
                                    <button
                                      onClick={() =>
                                        handleOpenSidebar(subAdmin, "view")
                                      }
                                      className="p-2 rounded-lg text-blue-600 hover:bg-blue-50 transition-colors"
                                      title="View Details"
                                    >
                                      <Eye className="h-4 w-4" />
                                    </button>
                                    <button
                                      onClick={() =>
                                        handleOpenSidebar(subAdmin, "edit")
                                      }
                                      className="p-2 rounded-lg text-gray-600 hover:bg-gray-100 transition-colors"
                                      title="Edit"
                                    >
                                      <Edit className="h-4 w-4" />
                                    </button>
                                    <button
                                      onClick={() => handleOpenStatusModal(subAdmin)}
                                      className={`p-2 rounded-lg transition-colors ${subAdmin.is_active
                                          ? 'text-orange-600 hover:bg-orange-50'
                                          : 'text-green-600 hover:bg-green-50'
                                        }`}
                                      title={subAdmin.is_active ? 'Deactivate' : 'Activate'}
                                    >
                                      {subAdmin.is_active ? (
                                        <UserX className="h-4 w-4" />
                                      ) : (
                                        <UserCheck className="h-4 w-4" />
                                      )}
                                    </button>
                                    {/* <button
                                  onClick={() => handleOpenDeleteModal(subAdmin)}
                                  className="p-2 rounded-lg text-red-600 hover:bg-red-50 transition-colors"
                                  title="Delete"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button> */}
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* Pagination */}
                    {pagination.totalPages > 1 && (
                      <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
                        <div className="text-sm text-gray-700">
                          Showing{" "}
                          {(pagination.currentPage - 1) *
                            pagination.itemsPerPage +
                            1}{" "}
                          to{" "}
                          {Math.min(
                            pagination.currentPage * pagination.itemsPerPage,
                            pagination.totalItems
                          )}{" "}
                          of {pagination.totalItems} results
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() =>
                              handlePageChange(pagination.currentPage - 1)
                            }
                            disabled={!pagination.hasPrev}
                            className="p-2 rounded-lg border border-gray-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors"
                          >
                            <ChevronLeft className="h-4 w-4" />
                          </button>

                          <div className="flex items-center gap-1">
                            {getVisiblePages().map((page, index) => (
                              <span key={index}>
                                {page === "..." ? (
                                  <span className="px-3 py-1 text-gray-500">
                                    ...
                                  </span>
                                ) : (
                                  <button
                                    onClick={() =>
                                      handlePageChange(page as number)
                                    }
                                    className={`px-3 py-1 rounded-lg text-sm transition-colors ${page === pagination.currentPage
                                        ? "bg-[#1F56A3] text-white"
                                        : "text-gray-700 hover:bg-gray-100"
                                      }`}
                                  >
                                    {page}
                                  </button>
                                )}
                              </span>
                            ))}
                          </div>

                          <button
                            onClick={() =>
                              handlePageChange(pagination.currentPage + 1)
                            }
                            disabled={!pagination.hasNext}
                            className="p-2 rounded-lg border border-gray-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors"
                          >
                            <ChevronRight className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            </>
          ) : (
            /* Roles Grid */
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {roles?.map((role) => (
                <div
                  key={role.id}
                  className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow"
                >
                  {/* Role Header */}
                  <div className="bg-gradient-to-r from-[#1F56A3] to-[#192B42] p-6 text-white">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                          <Shield className="h-6 w-6" />
                        </div>
                        <div>
                          <h3 className="text-lg font-bold text-white">
                            {role.role_name}
                          </h3>
                          <p className="text-sm text-white/80 mt-1">
                            {role.description}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Role Info */}
                  <div className="p-6">
                    <div className="space-y-4">
                      <div>
                        <p className="text-sm font-medium text-gray-600">
                          Role Code
                        </p>
                        <p className="text-gray-900 font-mono text-sm mt-1">
                          {role.role_code}
                        </p>
                      </div>

                      <div>
                        <p className="text-sm font-medium text-gray-600">
                          Permission Management
                        </p>
                        <p className="text-gray-900 text-sm mt-1">
                          {role.can_manage_permissions ? (
                            <span className="inline-flex items-center gap-1 text-green-600">
                              <span className="w-2 h-2 bg-green-600 rounded-full"></span>
                              Configurable
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-gray-600">
                              <span className="w-2 h-2 bg-gray-400 rounded-full"></span>
                              Fixed
                            </span>
                          )}
                        </p>
                      </div>

                      {/* Actions */}
                      {role.can_manage_permissions && (
                        <div className="pt-4 border-t border-gray-200">
                          <div className="flex gap-3">
                            <Button
                              onClick={() => handleManagePermissions(role)}
                              variant="outline"
                              className="flex-1 flex items-center justify-center gap-2"
                            >
                              <Settings className="h-4 w-4" />
                              Manage Permissions
                            </Button>

                            <Link
                              href={role.role_code === 'organization_subadmin' ? `/dnc/admin/role-management?tab=subadmins` : `/dnc/admin/agents`}
                              className="flex-1"
                            >
                              <Button
                                variant="outline"
                                className="w-full flex items-center justify-center gap-2"
                              >
                                <UserPlus className="h-4 w-4" />
                                View Users
                              </Button>
                            </Link>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Info Card - Only show on roles tab */}
          {activeTab === "roles" && (
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-blue-100 rounded-xl">
                  <Shield className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">
                    About Role Management
                  </h3>
                  <ul className="space-y-2 text-sm text-gray-700">
                    <li className="flex items-start gap-2">
                      <span className="text-blue-600 mt-1">•</span>
                      <span>
                        <strong>Organization Sub-Admin:</strong> Can be customized
                        with specific permissions for your organization
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-blue-600 mt-1">•</span>
                      <span>
                        <strong>Agent:</strong> Limited access role with
                        customizable permissions per agent
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-blue-600 mt-1">•</span>
                      <span>
                        <strong>Permission Inheritance:</strong> New users inherit
                        default role permissions, but can be customized
                        individually
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-blue-600 mt-1">•</span>
                      <span>
                        <strong>Manage Permissions:</strong> Configure default
                        permissions for each role that new users will receive
                      </span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* Modals and Sidebar */}
          <RightSidebar
            isOpen={isRightSidebarOpen}
            onClose={handleCloseSidebar}
            subAdmin={selectedSubAdmin}
            mode={sidebarMode}
            onDelete={handleSidebarDelete}
            onSuccess={loadSubAdmins}
          />

          <DeleteConfirmModal
            isOpen={isDeleteModalOpen}
            onClose={handleCloseDeleteModal}
            subAdmin={selectedSubAdmin}
            onSuccess={loadSubAdmins}
          />

          {/* Status Change Confirmation Modal */}
          {isStatusModalOpen && selectedSubAdmin && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
              <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-md w-full mx-4 overflow-hidden">
                {/* Header */}
                <div className={`px-6 py-4 ${statusAction === 'deactivate'
                    ? 'bg-gradient-to-r from-orange-500 to-orange-600'
                    : 'bg-gradient-to-r from-green-500 to-green-600'
                  }`}>
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-white/20 rounded-full backdrop-blur-sm">
                      {statusAction === 'deactivate' ? (
                        <UserX className="w-6 h-6 text-white" />
                      ) : (
                        <UserCheck className="w-6 h-6 text-white" />
                      )}
                    </div>
                    <h3 className="text-xl font-bold text-white">
                      {statusAction === 'deactivate' ? 'Deactivate Sub-Admin?' : 'Activate Sub-Admin?'}
                    </h3>
                  </div>
                </div>

                {/* Content */}
                <div className="p-6">
                  {/* User Info Card */}
                  <div className="bg-muted/50 border border-muted rounded-xl p-4 mb-6">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-gradient-to-br from-primary to-primary/80 rounded-full flex items-center justify-center text-white text-lg font-bold uppercase">
                        {selectedSubAdmin.first_name?.[0]}{selectedSubAdmin.last_name?.[0]}
                      </div>
                      <div>
                        <p className="font-semibold text-foreground">
                          {selectedSubAdmin.first_name} {selectedSubAdmin.last_name}
                        </p>
                        <p className="text-sm text-muted-foreground">{selectedSubAdmin.email}</p>
                      </div>
                    </div>
                  </div>

                  {/* Warning/Info Message */}
                  <div className={`border rounded-xl p-4 mb-6 ${statusAction === 'deactivate'
                      ? 'bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800'
                      : 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800'
                    }`}>
                    <div className="flex items-start gap-3">
                      <div className={`p-1.5 rounded-full flex-shrink-0 mt-0.5 ${statusAction === 'deactivate'
                          ? 'bg-orange-100 dark:bg-orange-900/30'
                          : 'bg-green-100 dark:bg-green-900/30'
                        }`}>
                        {statusAction === 'deactivate' ? (
                          <AlertCircle className="w-4 h-4 text-orange-600" />
                        ) : (
                          <CheckCircle2 className="w-4 h-4 text-green-600" />
                        )}
                      </div>
                      <div>
                        <p className={`font-semibold mb-1 ${statusAction === 'deactivate'
                            ? 'text-orange-900 dark:text-orange-100'
                            : 'text-green-900 dark:text-green-100'
                          }`}>
                          {statusAction === 'deactivate' ? 'Important Notice' : 'Confirmation'}
                        </p>
                        <p className={`text-sm ${statusAction === 'deactivate'
                            ? 'text-orange-700 dark:text-orange-300'
                            : 'text-green-700 dark:text-green-300'
                          }`}>
                          {statusAction === 'deactivate'
                            ? 'This sub-admin will lose access to the system immediately. They will not be able to log in or perform any actions until reactivated.'
                            : 'This sub-admin will regain full access to the system immediately. They will be able to log in and perform actions based on their assigned permissions.'
                          }
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Effects List */}
                  <div className="space-y-3 mb-6">
                    <p className="text-sm font-semibold text-foreground">
                      {statusAction === 'deactivate' ? 'Effects of Deactivation:' : 'Effects of Activation:'}
                    </p>
                    <ul className="space-y-2">
                      {statusAction === 'deactivate' ? (
                        <>
                          <li className="flex items-start gap-2 text-sm text-muted-foreground">
                            <XCircle className="w-4 h-4 text-orange-500 flex-shrink-0 mt-0.5" />
                            <span>Login access will be immediately revoked</span>
                          </li>
                          <li className="flex items-start gap-2 text-sm text-muted-foreground">
                            <XCircle className="w-4 h-4 text-orange-500 flex-shrink-0 mt-0.5" />
                            <span>All active sessions will be terminated</span>
                          </li>
                          <li className="flex items-start gap-2 text-sm text-muted-foreground">
                            <XCircle className="w-4 h-4 text-orange-500 flex-shrink-0 mt-0.5" />
                            <span>Permissions will be retained but inactive</span>
                          </li>
                        </>
                      ) : (
                        <>
                          <li className="flex items-start gap-2 text-sm text-muted-foreground">
                            <CheckCircle2 className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
                            <span>Login access will be immediately restored</span>
                          </li>
                          <li className="flex items-start gap-2 text-sm text-muted-foreground">
                            <CheckCircle2 className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
                            <span>All assigned permissions will become active</span>
                          </li>
                          <li className="flex items-start gap-2 text-sm text-muted-foreground">
                            <CheckCircle2 className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
                            <span>User will receive notification of reactivation</span>
                          </li>
                        </>
                      )}
                    </ul>
                  </div>
                </div>

                {/* Footer Actions */}
                <div className="bg-muted/30 px-6 py-4 border-t border-border">
                  <div className="flex justify-end gap-3">
                    <button
                      onClick={handleCloseStatusModal}
                      className="px-5 py-2.5 border border-border bg-background text-foreground rounded-lg font-semibold hover:bg-muted transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleConfirmStatusChange}
                      className={`px-5 py-2.5 rounded-lg font-semibold transition-all shadow-lg hover:shadow-xl flex items-center gap-2 ${statusAction === 'deactivate'
                          ? 'bg-orange-600 text-white hover:bg-orange-700'
                          : 'bg-green-600 text-white hover:bg-green-700'
                        }`}
                    >
                      {statusAction === 'deactivate' ? (
                        <>
                          <UserX className="w-4 h-4" />
                          Deactivate Sub-Admin
                        </>
                      ) : (
                        <>
                          <UserCheck className="w-4 h-4" />
                          Activate Sub-Admin
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      );
}
