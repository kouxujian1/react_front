import { http } from './request';
import { mockAuthApi } from './mockAuth';
import { LoginForm, User, ApiResponse } from '@/types';
import { API_ENDPOINTS } from '@/constants';

// 是否使用mock数据（开发环境或者没有后端时使用）
const USE_MOCK = false; // 使用真实的后端API

export const authApi = {
  // 登录
  login: (credentials: LoginForm): Promise<ApiResponse<{ token: string; user: User }>> => {
    if (USE_MOCK) {
      return mockAuthApi.login(credentials);
    }
    return http.post(API_ENDPOINTS.LOGIN, credentials);
  },

  // 登出
  logout: (): Promise<ApiResponse<null>> => {
    if (USE_MOCK) {
      return mockAuthApi.logout();
    }
    return http.post(API_ENDPOINTS.LOGOUT);
  },

  // 刷新token
  refreshToken: (): Promise<ApiResponse<{ token: string }>> => {
    if (USE_MOCK) {
      return mockAuthApi.refreshToken();
    }
    return http.post(API_ENDPOINTS.REFRESH_TOKEN);
  },

  // 获取用户信息
  getUserInfo: (): Promise<ApiResponse<User>> => {
    if (USE_MOCK) {
      return mockAuthApi.getUserInfo();
    }
    return http.get(API_ENDPOINTS.USER_INFO);
  },

  // 修改密码
  changePassword: (data: {
    oldPassword: string;
    newPassword: string;
    confirmPassword: string;
  }): Promise<ApiResponse<null>> => {
    return http.put('/auth/change-password', data);
  },

  // 重置密码
  resetPassword: (data: {
    email: string;
  }): Promise<ApiResponse<null>> => {
    return http.post('/auth/reset-password', data);
  },

  // 获取验证码
  getCaptcha: (): Promise<ApiResponse<{
    captchaId: string;
    captchaImage: string;
  }>> => {
    return http.get('/auth/captcha');
  },
}; 