import React, { Suspense } from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import { Spin, Result, Button } from 'antd';
import BasicLayout from '@/layouts/BasicLayout/BasicLayout';
import Login from '@/pages/Login';
import Dashboard from '@/pages/Dashboard';
import { useAuthStore } from '@/store/authStore';

// 路由守卫组件
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isLoggedIn } = useAuthStore();
  
  if (!isLoggedIn) {
    return <Navigate to="/login" replace />;
  }
  
  return <>{children}</>;
};

// 权限路由守卫组件
const PermissionRoute: React.FC<{ 
  children: React.ReactNode; 
  permission: string;
}> = ({ children, permission }) => {
  const { hasPermission, isLoggedIn } = useAuthStore();
  
  if (!isLoggedIn) {
    return <Navigate to="/login" replace />;
  }
  
  if (!hasPermission(permission)) {
    return (
      <Result
        status="403"
        title="403"
        subTitle="抱歉，您没有权限访问此页面。"
        extra={
          <Button type="primary" onClick={() => window.history.back()}>
            返回上一页
          </Button>
        }
      />
    );
  }
  
  return <>{children}</>;
};

// 加载组件
const Loading: React.FC = () => (
  <div style={{ 
    display: 'flex', 
    justifyContent: 'center', 
    alignItems: 'center', 
    height: '200px' 
  }}>
    <Spin size="large" />
  </div>
);

// 懒加载组件
const UserManagement = React.lazy(() => import('@/pages/System/UserManagement'));
const RoleManagement = React.lazy(() => import('@/pages/System/RoleManagement'));
const PermissionManagement = React.lazy(() => import('@/pages/System/PermissionManagement'));

// 路由配置
export const router = createBrowserRouter([
  {
    path: '/login',
    element: <Login />,
  },
  {
    path: '/',
    element: (
      <ProtectedRoute>
        <BasicLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <Navigate to="/dashboard" replace />,
      },
      {
        path: 'dashboard',
        element: (
          <PermissionRoute permission="dashboard:view">
            <Dashboard />
          </PermissionRoute>
        ),
      },
      {
        path: 'system',
        children: [
          {
            path: 'users',
            element: (
              <PermissionRoute permission="user:view">
                <Suspense fallback={<Loading />}>
                  <UserManagement />
                </Suspense>
              </PermissionRoute>
            ),
          },
          {
            path: 'roles',
            element: (
              <PermissionRoute permission="role:view">
                <Suspense fallback={<Loading />}>
                  <RoleManagement />
                </Suspense>
              </PermissionRoute>
            ),
          },
          {
            path: 'permissions',
            element: (
              <PermissionRoute permission="permission:view">
                <Suspense fallback={<Loading />}>
                  <PermissionManagement />
                </Suspense>
              </PermissionRoute>
            ),
          },
        ],
      },
    ],
  },
  {
    path: '*',
    element: <Navigate to="/dashboard" replace />,
  },
]);

export default router; 