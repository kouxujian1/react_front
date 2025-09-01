import { http } from './request';
import { User, ApiResponse, PaginationResult } from '@/types';

export interface CreateUserRequest {
  username: string;
  password: string;
  nickname: string;
  email?: string;
  phone?: string;
  status: 'active' | 'inactive';
}

export interface UpdateUserRequest {
  username: string;
  password?: string;
  nickname: string;
  email?: string;
  phone?: string;
  status: 'active' | 'inactive';
}

export interface SearchUsersRequest {
  current?: number;
  pageSize?: number;
  keyword?: string;
  status?: string;
  roleId?: number;
}

export interface AssignRolesRequest {
  roleIds: number[];
}

export interface UpdateStatusRequest {
  status: 'active' | 'inactive';
}

export interface ResetPasswordRequest {
  newPassword: string;
}

export const userApi = {
  // 获取用户列表
  getUsers: (params?: SearchUsersRequest): Promise<ApiResponse<PaginationResult<User>>> => {
    return http.get('/users', { params });
  },

  // 搜索用户
  searchUsers: (params: SearchUsersRequest): Promise<ApiResponse<PaginationResult<User>>> => {
    return http.get('/users/search', { params });
  },

  // 获取用户详情
  getUserDetail: (id: number): Promise<ApiResponse<User>> => {
    return http.get(`/users/${id}`);
  },

  // 创建用户
  createUser: (data: CreateUserRequest): Promise<ApiResponse<User>> => {
    return http.post('/users', data);
  },

  // 更新用户
  updateUser: (id: number, data: UpdateUserRequest): Promise<ApiResponse<User>> => {
    return http.put(`/users/${id}`, data);
  },

  // 删除用户
  deleteUser: (id: number): Promise<ApiResponse<null>> => {
    return http.delete(`/users/${id}`);
  },

  // 批量删除用户
  batchDeleteUsers: (ids: number[]): Promise<ApiResponse<null>> => {
    return http.delete('/users/batch', { data: { ids } });
  },

  // 更新用户状态
  updateUserStatus: (id: number, data: UpdateStatusRequest): Promise<ApiResponse<null>> => {
    return http.put(`/users/${id}/status`, data);
  },

  // 为用户分配角色
  assignRoles: (id: number, data: AssignRolesRequest): Promise<ApiResponse<User>> => {
    return http.put(`/users/${id}/roles`, data);
  },

  // 重置用户密码
  resetPassword: (id: number, data: ResetPasswordRequest): Promise<ApiResponse<null>> => {
    return http.put(`/users/${id}/reset-password`, data);
  },
};

