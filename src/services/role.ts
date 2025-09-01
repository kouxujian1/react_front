import { http } from './request';
import { Role, User, ApiResponse, PaginationResult } from '@/types';

export interface CreateRoleRequest {
  name: string;
  code: string;
  description?: string;
  status: 'active' | 'inactive';
}

export interface UpdateRoleRequest {
  name: string;
  code: string;
  description?: string;
  status: 'active' | 'inactive';
}

export interface SearchRolesRequest {
  current?: number;
  pageSize?: number;
  keyword?: string;
  status?: string;
}

export interface AssignPermissionsRequest {
  permissionIds: number[];
}

export interface UpdateStatusRequest {
  status: 'active' | 'inactive';
}

export const roleApi = {
  // 获取角色列表（分页）
  getRoles: (params?: SearchRolesRequest): Promise<ApiResponse<PaginationResult<Role>>> => {
    return http.get('/roles', { params });
  },

  // 获取所有角色（不分页）
  getAllRoles: (): Promise<ApiResponse<Role[]>> => {
    return http.get('/roles/all');
  },

  // 搜索角色
  searchRoles: (params: SearchRolesRequest): Promise<ApiResponse<PaginationResult<Role>>> => {
    return http.get('/roles/search', { params });
  },

  // 获取角色详情
  getRoleDetail: (id: number): Promise<ApiResponse<Role>> => {
    return http.get(`/roles/${id}`);
  },

  // 获取角色关联的用户
  getRoleUsers: (id: number): Promise<ApiResponse<User[]>> => {
    return http.get(`/roles/${id}/users`);
  },

  // 创建角色
  createRole: (data: CreateRoleRequest): Promise<ApiResponse<Role>> => {
    return http.post('/roles', data);
  },

  // 更新角色
  updateRole: (id: number, data: UpdateRoleRequest): Promise<ApiResponse<Role>> => {
    return http.put(`/roles/${id}`, data);
  },

  // 删除角色
  deleteRole: (id: number): Promise<ApiResponse<null>> => {
    return http.delete(`/roles/${id}`);
  },

  // 批量删除角色
  batchDeleteRoles: (ids: number[]): Promise<ApiResponse<null>> => {
    return http.delete('/roles/batch', { data: { ids } });
  },

  // 更新角色状态
  updateRoleStatus: (id: number, data: UpdateStatusRequest): Promise<ApiResponse<null>> => {
    return http.put(`/roles/${id}/status`, data);
  },

  // 为角色分配权限
  assignPermissions: (id: number, data: AssignPermissionsRequest): Promise<ApiResponse<Role>> => {
    return http.put(`/roles/${id}/permissions`, data);
  },
};

