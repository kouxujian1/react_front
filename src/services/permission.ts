import { http } from './request';
import { Permission, Role, ApiResponse, PaginationResult } from '@/types';

export interface CreatePermissionRequest {
  code: string;
  name: string;
  type: 'menu' | 'button' | 'api';
  resource: string;
  action: string;
  description?: string;
  parentId?: number;
}

export interface UpdatePermissionRequest {
  code: string;
  name: string;
  type: 'menu' | 'button' | 'api';
  resource: string;
  action: string;
  description?: string;
  parentId?: number;
}

export interface SearchPermissionsRequest {
  current?: number;
  pageSize?: number;
  keyword?: string;
  type?: string;
  resource?: string;
  parentId?: number;
}

export interface PermissionTreeNode {
  id: number;
  code: string;
  name: string;
  type: string;
  resource: string;
  action: string;
  description?: string;
  parentId?: number;
  createTime: string;
  updateTime: string;
  children: PermissionTreeNode[];
}

export const permissionApi = {
  // 获取权限列表（分页）
  getPermissions: (params?: SearchPermissionsRequest): Promise<ApiResponse<PaginationResult<Permission>>> => {
    return http.get('/permissions', { params });
  },

  // 获取所有权限（不分页）
  getAllPermissions: (): Promise<ApiResponse<Permission[]>> => {
    return http.get('/permissions/all');
  },

  // 获取权限树形结构
  getPermissionTree: (): Promise<ApiResponse<PermissionTreeNode[]>> => {
    return http.get('/permissions/tree');
  },

  // 搜索权限
  searchPermissions: (params: SearchPermissionsRequest): Promise<ApiResponse<PaginationResult<Permission>>> => {
    return http.get('/permissions/search', { params });
  },

  // 获取权限详情
  getPermissionDetail: (id: number): Promise<ApiResponse<Permission>> => {
    return http.get(`/permissions/${id}`);
  },

  // 获取权限关联的角色
  getPermissionRoles: (id: number): Promise<ApiResponse<Role[]>> => {
    return http.get(`/permissions/${id}/roles`);
  },

  // 创建权限
  createPermission: (data: CreatePermissionRequest): Promise<ApiResponse<Permission>> => {
    return http.post('/permissions', data);
  },

  // 更新权限
  updatePermission: (id: number, data: UpdatePermissionRequest): Promise<ApiResponse<Permission>> => {
    return http.put(`/permissions/${id}`, data);
  },

  // 删除权限
  deletePermission: (id: number): Promise<ApiResponse<null>> => {
    return http.delete(`/permissions/${id}`);
  },

  // 批量删除权限
  batchDeletePermissions: (ids: number[]): Promise<ApiResponse<null>> => {
    return http.delete('/permissions/batch', { data: { ids } });
  },
};

