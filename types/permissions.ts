// Permission Types based on API structure

export interface Permission {
  id: number;
  code: string;
  name: string;
}

export interface PermissionModule {
  id: number;
  module_code: string;
  module_name: string;
  permissions: Permission[];
}

export interface UserPermissions {
  [moduleCode: string]: {
    [permissionCode: string]: boolean;
  };
}

export interface Role {
  id: number;
  role_name: string;
  role_code: string;
  description?: string;
  can_manage_permissions: boolean;
}

export interface User {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  phone?: string;
  role_code: string;
  role_name: string;
  status: 'active' | 'inactive' | 'suspended';
  created_at: string;
  updated_at: string;
  last_login?: string;
  role_id?: number;
  organization_id?: string;
  is_active?: any;
  is_verified?: boolean;
  organization_name?: string;
  profile_picture?: string | null;
}

export interface SubAdmin extends User {
  // Sub-admin specific fields can be added here
}

export interface PaginatedSubAdminsResponse {
  data: SubAdmin[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    itemsPerPage: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

export interface SubAdminListParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: 'active' | 'inactive' | 'suspended';
  role_code?: string;
  sort_by?: string;
  sort_order?: 'asc' | 'desc';
}

export interface UserWithPermissions {
  user: User;
  permissions: UserPermissions;
}

export interface RolePermissionsResponse {
  role: {
    id: number;
    role_name: string;
    role_code: string;
  };
  permissions: UserPermissions;
}

export interface UpdatePermissionsRequest {
  permissions: UserPermissions;
}

export interface UpdatePermissionsResponse {
  role_id?: number;
  user_id?: number;
  role_code?: string;
  updated_count: number;
  updated_at: string;
}

// API Response types
export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

export interface ApiError {
  statusCode: number;
  message: string;
  error?: string;
}
