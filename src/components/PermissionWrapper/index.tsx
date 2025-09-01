import React from 'react';
import { PermissionWrapperProps } from '@/types';
import { useAuthStore } from '@/store/authStore';

/**
 * 权限包装组件
 * 用于控制子组件的显示权限
 */
const PermissionWrapper: React.FC<PermissionWrapperProps> = ({
  permission,
  fallback = null,
  mode = 'any',
  children,
}) => {
  const { hasPermission, hasAnyPermission, hasAllPermissions } = useAuthStore();

  // 检查权限
  const checkPermission = (): boolean => {
    if (!permission) {
      return true;
    }

    if (typeof permission === 'string') {
      return hasPermission(permission);
    }

    if (Array.isArray(permission)) {
      if (mode === 'all') {
        return hasAllPermissions(permission);
      } else {
        return hasAnyPermission(permission);
      }
    }

    return false;
  };

  const hasAccess = checkPermission();

  if (!hasAccess) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
};

export default PermissionWrapper; 