import { AppConfig } from '@/types';

// 应用配置
export const APP_CONFIG: AppConfig = {
  title: 'React Admin',
  version: '1.0.0',
  logo: '/logo.svg',
  apiUrl: 'http://localhost:8082/api',
  tokenKey: 'admin_token',
  layout: {
    collapsed: false,
    theme: 'light',
    primaryColor: '#1890ff',
    fixedHeader: true,
    fixedSider: true,
    multiTab: true,
  },
};

// 存储键名
export const STORAGE_KEYS = {
  TOKEN: 'admin_token',
  USER_INFO: 'admin_user_info',
  LAYOUT_CONFIG: 'admin_layout_config',
  MENU_CONFIG: 'admin_menu_config',
} as const;

// 权限常量
export const PERMISSIONS = {
  // 系统管理
  SYSTEM_VIEW: 'system:view',
  
  // 用户管理
  USER_VIEW: 'user:view',
  USER_CREATE: 'user:create',
  USER_EDIT: 'user:edit',
  USER_DELETE: 'user:delete',
  USER_EXPORT: 'user:export',
  
  // 角色管理
  ROLE_VIEW: 'role:view',
  ROLE_CREATE: 'role:create',
  ROLE_EDIT: 'role:edit',
  ROLE_DELETE: 'role:delete',
  ROLE_ASSIGN: 'role:assign',
  
  // 权限管理
  PERMISSION_VIEW: 'permission:view',
  PERMISSION_CREATE: 'permission:create',
  PERMISSION_EDIT: 'permission:edit',
  PERMISSION_DELETE: 'permission:delete',
  
  // 菜单管理
  MENU_VIEW: 'menu:view',
  MENU_CREATE: 'menu:create',
  MENU_EDIT: 'menu:edit',
  MENU_DELETE: 'menu:delete',
  
  // 操作日志
  LOG_VIEW: 'log:view',
  LOG_EXPORT: 'log:export',
  
  // 仪表板
  DASHBOARD_VIEW: 'dashboard:view',
} as const;

// API端点
export const API_ENDPOINTS = {
  // 认证相关
  LOGIN: '/auth/login',
  LOGOUT: '/auth/logout',
  REFRESH_TOKEN: '/auth/refresh',
  USER_INFO: '/auth/user-info',
  
  // 用户管理
  USERS: '/users',
  USER_ROLES: '/users/:id/roles',
  
  // 角色管理
  ROLES: '/roles',
  ROLE_PERMISSIONS: '/roles/:id/permissions',
  
  // 权限管理
  PERMISSIONS: '/permissions',
  PERMISSION_TREE: '/permissions/tree',
  
  // 菜单管理
  MENUS: '/menus',
  MENU_TREE: '/menus/tree',
  
  // 操作日志
  OPERATION_LOGS: '/operation-logs',
  
  // 仪表板
  DASHBOARD_STATS: '/dashboard/stats',
} as const;

// HTTP状态码
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  INTERNAL_SERVER_ERROR: 500,
} as const;

// 业务状态码
export const BUSINESS_CODE = {
  SUCCESS: 0,
  FAIL: 1,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  TOKEN_EXPIRED: 4001,
  TOKEN_INVALID: 4002,
} as const;

// 分页默认配置
export const PAGINATION_CONFIG = {
  DEFAULT_PAGE: 1,
  DEFAULT_PAGE_SIZE: 10,
  PAGE_SIZE_OPTIONS: ['10', '20', '50', '100'],
  SHOW_SIZE_CHANGER: true,
  SHOW_QUICK_JUMPER: true,
  SHOW_TOTAL: (total: number, range: [number, number]) =>
    `共 ${total} 条记录，当前显示 ${range[0]}-${range[1]} 条`,
} as const;

// 表格默认配置
export const TABLE_CONFIG = {
  BORDERED: true,
  SIZE: 'middle' as const,
  SCROLL: { x: 'max-content' },
  PAGINATION: PAGINATION_CONFIG,
} as const;

// 上传配置
export const UPLOAD_CONFIG = {
  MAX_SIZE: 5 * 1024 * 1024, // 5MB
  ACCEPTED_TYPES: ['image/jpeg', 'image/png', 'image/gif'],
  UPLOAD_URL: '/upload',
} as const;

// 主题配置
export const THEME_CONFIG = {
  PRIMARY_COLOR: '#1890ff',
  SUCCESS_COLOR: '#52c41a',
  WARNING_COLOR: '#faad14',
  ERROR_COLOR: '#f5222d',
  INFO_COLOR: '#1890ff',
} as const; 