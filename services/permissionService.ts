import api from './api';
import {
  ApiResponse,
  UserWithPermissions,
  Role,
  PermissionModule,
  RolePermissionsResponse,
  UpdatePermissionsRequest,
  UpdatePermissionsResponse,
  UserPermissions,
} from '@/types/permissions';

class PermissionService {
  // Get current user's permissions (use on login)
  async getCurrentUserPermissions(): Promise<UserWithPermissions> {
    try {
      const response = await api.get<ApiResponse<UserWithPermissions>>('/auth/me/permissions');
      return response.data;
    } catch (error) {
      console.error('Failed to fetch user permissions:', error);
      throw error;
    }
  }

  // Get all roles that current user can manage
  async getAllRoles(): Promise<Role[]> {
    try {
      const response = await api.get<ApiResponse<Role[]>>('/roles');
      return response.data;
    } catch (error) {
      console.error('Failed to fetch roles:', error);
      throw error;
    }
  }

  // Get default permissions for a specific role
  async getRolePermissions(roleId: number): Promise<RolePermissionsResponse> {
    try {
      const response = await api.get<ApiResponse<RolePermissionsResponse>>(`/roles/${roleId}/permissions`);
      return response.data;
    } catch (error) {
      console.error('Failed to fetch role permissions:', error);
      throw error;
    }
  }

  // Update default permissions for a role
  async updateRolePermissions(
    roleId: number,
    permissions: UpdatePermissionsRequest
  ): Promise<UpdatePermissionsResponse> {
    try {
      const response = await api.put<ApiResponse<UpdatePermissionsResponse>>(`/roles/${roleId}/permissions`, permissions);
      return response.data;
    } catch (error) {
      console.error('Failed to update role permissions:', error);
      throw error;
    }
  }

  // Get all permission modules with their permissions
  async getPermissionModules(): Promise<PermissionModule[]> {
    try {
      const response = await api.get<ApiResponse<PermissionModule[]>>('/permissions/modules');
      return response.data;
    } catch (error) {
      console.error('Failed to fetch permission modules:', error);
      throw error;
    }
  }

  // Get permissions for a specific user
  async getUserPermissions(userId: number): Promise<UserWithPermissions> {
    try {
      const response = await api.get<ApiResponse<UserWithPermissions>>(`/users/${userId}/permissions`);
      return response.data;
    } catch (error) {
      console.error('Failed to fetch user permissions:', error);
      throw error;
    }
  }

  // Update permissions for a specific user
  async updateUserPermissions(
    userId: number,
    permissions: UpdatePermissionsRequest
  ): Promise<UpdatePermissionsResponse> {
    try {
      const response = await api.put<ApiResponse<UpdatePermissionsResponse>>(`/users/${userId}/permissions`, permissions);
      return response.data;
    } catch (error) {
      console.error('Failed to update user permissions:', error);
      throw error;
    }
  }

  // Reset user permissions to role defaults
  async resetUserPermissions(userId: number): Promise<{ user_id: number; role_code: string }> {
    try {
      const response = await api.post<ApiResponse<{ user_id: number; role_code: string }>>(`/users/${userId}/permissions/reset`, {});
      return response.data;
    } catch (error) {
      console.error('Failed to reset user permissions:', error);
      throw error;
    }
  }

  // Helper: Check if user has a specific permission
  hasPermission(permissions: UserPermissions, module: string, action: string): boolean {
    return permissions?.[module]?.[action] === true;
  }

  // Helper: Check if user has any of the specified permissions
  hasAnyPermission(permissions: UserPermissions, module: string, actions: string[]): boolean {
    return actions.some(action => this.hasPermission(permissions, module, action));
  }

  // Helper: Check if user has all of the specified permissions
  hasAllPermissions(permissions: UserPermissions, module: string, actions: string[]): boolean {
    return actions.every(action => this.hasPermission(permissions, module, action));
  }
}

export const permissionService = new PermissionService();
export default permissionService;
