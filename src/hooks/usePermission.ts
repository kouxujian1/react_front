import { useCallback } from 'react';
import { useAuthStore } from '@/store/authStore';

/**
 * 权限检查Hook
 * 提供便捷的权限检查方法
 */
export const usePermission = () => {
  const { permissions, hasPermission, hasAnyPermission, hasAllPermissions } = useAuthStore();

  // 检查单个权限
  const checkPermission = useCallback(
    (permission: string): boolean => {
      return hasPermission(permission);
    },
    [hasPermission]
  );

  // 检查多个权限（任意一个）
  const checkAnyPermission = useCallback(
    (permissions: string[]): boolean => {
      return hasAnyPermission(permissions);
    },
    [hasAnyPermission]
  );

  // 检查多个权限（全部）
  const checkAllPermissions = useCallback(
    (permissions: string[]): boolean => {
      return hasAllPermissions(permissions);
    },
    [hasAllPermissions]
  );

  // 检查是否为超级管理员
  const isSuperAdmin = useCallback((): boolean => {
    if (!permissions || !Array.isArray(permissions)) {
      return false;
    }
    return permissions.includes('*') || permissions.includes('admin:super');
  }, [permissions]);

  // 检查是否有管理员权限
  const isAdmin = useCallback((): boolean => {
    if (!permissions || !Array.isArray(permissions)) {
      return false;
    }
    return isSuperAdmin() || permissions.some(p => p.startsWith('admin:'));
  }, [permissions, isSuperAdmin]);

  return {
    permissions,
    checkPermission,
    checkAnyPermission,
    checkAllPermissions,
    isSuperAdmin,
    isAdmin,
  };
}; 