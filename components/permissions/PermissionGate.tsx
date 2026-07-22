"use client";

import { ReactNode } from 'react';
import { usePermissions } from '@/contexts/PermissionContext';

interface PermissionGateProps {
  module: string;
  action: string;
  children: ReactNode;
  fallback?: ReactNode;
}

export function PermissionGate({ 
  module, 
  action, 
  children, 
  fallback = null 
}: PermissionGateProps) {
  const { hasPermission, loading } = usePermissions();

  if (loading) return null;
  
  return hasPermission(module, action) ? <>{children}</> : <>{fallback}</>;
}

interface AnyPermissionGateProps {
  module: string;
  actions: string[];
  children: ReactNode;
  fallback?: ReactNode;
}

export function AnyPermissionGate({ 
  module, 
  actions, 
  children, 
  fallback = null 
}: AnyPermissionGateProps) {
  const { hasAnyPermission, loading } = usePermissions();

  if (loading) return null;
  
  return hasAnyPermission(module, actions) ? <>{children}</> : <>{fallback}</>;
}

interface AllPermissionsGateProps {
  module: string;
  actions: string[];
  children: ReactNode;
  fallback?: ReactNode;
}

export function AllPermissionsGate({ 
  module, 
  actions, 
  children, 
  fallback = null 
}: AllPermissionsGateProps) {
  const { hasAllPermissions, loading } = usePermissions();

  if (loading) return null;
  
  return hasAllPermissions(module, actions) ? <>{children}</> : <>{fallback}</>;
}
