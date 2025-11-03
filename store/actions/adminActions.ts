export const ADMIN_ACTIONS = {
  SET_ORGANIZATIONS: "SET_ORGANIZATIONS",
  ADD_ORGANIZATION: "ADD_ORGANIZATION",
  UPDATE_ORGANIZATION: "UPDATE_ORGANIZATION",
  DELETE_ORGANIZATION: "DELETE_ORGANIZATION",
  SUSPEND_ORGANIZATION: "SUSPEND_ORGANIZATION",
  ACTIVATE_ORGANIZATION: "ACTIVATE_ORGANIZATION",
  SET_SELECTED_ORGANIZATION: "SET_SELECTED_ORGANIZATION",
  SET_ROLES: "SET_ROLES",
  ADD_ROLE: "ADD_ROLE",
  UPDATE_ROLE: "UPDATE_ROLE",
  DELETE_ROLE: "DELETE_ROLE",
  SET_ACTIVITY_LOGS: "SET_ACTIVITY_LOGS",
  SET_ADMIN_LOADING: "SET_ADMIN_LOADING",
  SET_ADMIN_ERROR: "SET_ADMIN_ERROR",
  SET_FILTERS: "SET_FILTERS",
  SET_PAGINATION: "SET_PAGINATION",
} as const;

// Import from lib/types/organization.ts
import { Organization as OrgType } from "@/lib/types/organization";

export type Organization = OrgType;

export interface Role {
  id: number;
  name: string;
  description: string;
  permissions: string[];
  userCount: number;
  tenant_id: string;
}

export interface ActivityLog {
  id: number;
  timestamp: string;
  user: string;
  action: string;
  target: string;
  details: string;
  ipAddress: string;
  status: "success" | "failed" | "pending";
  tenant_id: string;
}

export interface SetOrganizationsAction {
  type: typeof ADMIN_ACTIONS.SET_ORGANIZATIONS;
  payload: Organization[];
}

export interface AddOrganizationAction {
  type: typeof ADMIN_ACTIONS.ADD_ORGANIZATION;
  payload: Organization;
}

export interface UpdateOrganizationAction {
  type: typeof ADMIN_ACTIONS.UPDATE_ORGANIZATION;
  payload: Organization;
}

export interface DeleteOrganizationAction {
  type: typeof ADMIN_ACTIONS.DELETE_ORGANIZATION;
  payload: string;
}

export interface SuspendOrganizationAction {
  type: typeof ADMIN_ACTIONS.SUSPEND_ORGANIZATION;
  payload: string;
}

export interface ActivateOrganizationAction {
  type: typeof ADMIN_ACTIONS.ACTIVATE_ORGANIZATION;
  payload: string;
}

export interface SetSelectedOrganizationAction {
  type: typeof ADMIN_ACTIONS.SET_SELECTED_ORGANIZATION;
  payload: Organization | null;
}

export interface SetFiltersAction {
  type: typeof ADMIN_ACTIONS.SET_FILTERS;
  payload: { status?: string; search?: string };
}

export interface SetPaginationAction {
  type: typeof ADMIN_ACTIONS.SET_PAGINATION;
  payload: { page?: number; perPage?: number; total?: number };
}

export interface SetRolesAction {
  type: typeof ADMIN_ACTIONS.SET_ROLES;
  payload: Role[];
}

export interface AddRoleAction {
  type: typeof ADMIN_ACTIONS.ADD_ROLE;
  payload: Role;
}

export interface UpdateRoleAction {
  type: typeof ADMIN_ACTIONS.UPDATE_ROLE;
  payload: Role;
}

export interface DeleteRoleAction {
  type: typeof ADMIN_ACTIONS.DELETE_ROLE;
  payload: number;
}

export interface SetActivityLogsAction {
  type: typeof ADMIN_ACTIONS.SET_ACTIVITY_LOGS;
  payload: ActivityLog[];
}

export interface SetAdminLoadingAction {
  type: typeof ADMIN_ACTIONS.SET_ADMIN_LOADING;
  payload: boolean;
}

export interface SetAdminErrorAction {
  type: typeof ADMIN_ACTIONS.SET_ADMIN_ERROR;
  payload: string | null;
}

export type AdminActionTypes =
  | SetOrganizationsAction
  | AddOrganizationAction
  | UpdateOrganizationAction
  | DeleteOrganizationAction
  | SuspendOrganizationAction
  | ActivateOrganizationAction
  | SetSelectedOrganizationAction
  | SetRolesAction
  | AddRoleAction
  | UpdateRoleAction
  | DeleteRoleAction
  | SetActivityLogsAction
  | SetAdminLoadingAction
  | SetAdminErrorAction
  | SetFiltersAction
  | SetPaginationAction;

// Action Creators
export function setOrganizations(organizations: Organization[]): SetOrganizationsAction {
  return {
    type: ADMIN_ACTIONS.SET_ORGANIZATIONS,
    payload: organizations,
  };
}

export function addOrganization(organization: Organization): AddOrganizationAction {
  return {
    type: ADMIN_ACTIONS.ADD_ORGANIZATION,
    payload: organization,
  };
}

export function updateOrganization(organization: Organization): UpdateOrganizationAction {
  return {
    type: ADMIN_ACTIONS.UPDATE_ORGANIZATION,
    payload: organization,
  };
}

export function deleteOrganization(id: string): DeleteOrganizationAction {
  return {
    type: ADMIN_ACTIONS.DELETE_ORGANIZATION,
    payload: id,
  };
}

export function suspendOrganization(id: string): SuspendOrganizationAction {
  return {
    type: ADMIN_ACTIONS.SUSPEND_ORGANIZATION,
    payload: id,
  };
}

export function activateOrganization(id: string): ActivateOrganizationAction {
  return {
    type: ADMIN_ACTIONS.ACTIVATE_ORGANIZATION,
    payload: id,
  };
}

export function setSelectedOrganization(organization: Organization | null): SetSelectedOrganizationAction {
  return {
    type: ADMIN_ACTIONS.SET_SELECTED_ORGANIZATION,
    payload: organization,
  };
}

export function setFilters(filters: { status?: string; search?: string }): SetFiltersAction {
  return {
    type: ADMIN_ACTIONS.SET_FILTERS,
    payload: filters,
  };
}

export function setPagination(pagination: { page?: number; perPage?: number; total?: number }): SetPaginationAction {
  return {
    type: ADMIN_ACTIONS.SET_PAGINATION,
    payload: pagination,
  };
}

export function setRoles(roles: Role[]): SetRolesAction {
  return {
    type: ADMIN_ACTIONS.SET_ROLES,
    payload: roles,
  };
}

export function addRole(role: Role): AddRoleAction {
  return {
    type: ADMIN_ACTIONS.ADD_ROLE,
    payload: role,
  };
}

export function updateRole(role: Role): UpdateRoleAction {
  return {
    type: ADMIN_ACTIONS.UPDATE_ROLE,
    payload: role,
  };
}

export function deleteRole(id: number): DeleteRoleAction {
  return {
    type: ADMIN_ACTIONS.DELETE_ROLE,
    payload: id,
  };
}

export function setActivityLogs(logs: ActivityLog[]): SetActivityLogsAction {
  return {
    type: ADMIN_ACTIONS.SET_ACTIVITY_LOGS,
    payload: logs,
  };
}

export function setAdminLoading(loading: boolean): SetAdminLoadingAction {
  return {
    type: ADMIN_ACTIONS.SET_ADMIN_LOADING,
    payload: loading,
  };
}

export function setAdminError(error: string | null): SetAdminErrorAction {
  return {
    type: ADMIN_ACTIONS.SET_ADMIN_ERROR,
    payload: error,
  };
}
