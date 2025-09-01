import React from 'react';

// 用户相关类型
export interface User {
  id: number;
  username: string;
  nickname: string;
  avatar?: string;
  email?: string;
  phone?: string;
  status: 'active' | 'inactive';
  roles: Role[];
  permissions: string[];
  createTime: string;
  updateTime: string;
}

// 角色相关类型
export interface Role {
  id: number;
  name: string;
  code: string;
  description?: string;
  status: 'active' | 'inactive';
  permissions: Permission[];
  createTime: string;
  updateTime: string;
}

// 权限相关类型
export interface Permission {
  id: number;
  code: string;
  name: string;
  type: 'menu' | 'button' | 'api';
  resource: string;
  action: string;
  description?: string;
  parentId?: number;
  createTime: string;
  updateTime: string;
  parent?: Permission;
  children?: Permission[];
}

// 菜单相关类型
export interface MenuItem {
  key: string;
  path: string;
  name: string;
  icon?: string;
  permission?: string;
  children?: MenuItem[];
  hideInMenu?: boolean;
  parentKey?: string;
  component?: string;
  redirect?: string;
  meta?: {
    title: string;
    requireAuth: boolean;
    keepAlive?: boolean;
  };
}

// 路由配置类型
export interface RouteConfig {
  path: string;
  component: React.ComponentType;
  permission?: string;
  children?: RouteConfig[];
  redirect?: string;
  meta?: {
    title: string;
    requireAuth: boolean;
    keepAlive?: boolean;
  };
}

// 面包屑类型
export interface BreadcrumbItem {
  key: string;
  title: string;
  path?: string;
}

// 登录表单类型
export interface LoginForm {
  username: string;
  password: string;
  remember?: boolean;
  captcha?: string;
}

// API响应类型
export interface ApiResponse<T = any> {
  code: number;
  message: string;
  data: T;
  success: boolean;
}

// 分页参数类型
export interface PaginationParams {
  current: number;
  pageSize: number;
  total?: number;
}

// 分页响应类型
export interface PaginatedResponse<T> {
  list: T[];
  pagination: {
    current: number;
    pageSize: number;
    total: number;
  };
}

// 后端分页结果类型
export interface PaginationResult<T> {
  list: T[];
  pagination: {
    current: number;
    pageSize: number;
    total: number;
  };
}

// 权限包装组件Props类型
export interface PermissionWrapperProps {
  permission: string | string[];
  fallback?: React.ReactNode;
  mode?: 'all' | 'any';
  children: React.ReactNode;
}

// 应用主题类型
export type ThemeMode = 'light' | 'dark';

// 布局配置类型
export interface LayoutConfig {
  collapsed: boolean;
  theme: ThemeMode;
  primaryColor: string;
  fixedHeader: boolean;
  fixedSider: boolean;
  multiTab: boolean;
}

// 应用配置类型
export interface AppConfig {
  title: string;
  version: string;
  logo: string;
  apiUrl: string;
  tokenKey: string;
  layout: LayoutConfig;
}

// 操作日志类型
export interface OperationLog {
  id: string;
  userId: string;
  username: string;
  action: string;
  resource: string;
  method: string;
  url: string;
  ip: string;
  userAgent: string;
  params?: string;
  result: 'success' | 'error';
  errorMessage?: string;
  duration: number;
  createTime: string;
} 