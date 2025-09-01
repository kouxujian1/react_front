import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User, LoginForm } from '@/types';
import { STORAGE_KEYS } from '@/constants';
import { authApi } from '@/services/auth';
import { message } from 'antd';

interface AuthState {
  // 状态
  user: User | null;
  token: string | null;
  permissions: string[];
  isLoading: boolean;
  isLoggedIn: boolean;

  // 操作
  login: (credentials: LoginForm) => Promise<boolean>;
  logout: () => void;
  refreshToken: () => Promise<boolean>;
  getUserInfo: () => Promise<void>;
  updateUserInfo: (userInfo: Partial<User>) => void;
  
  // 权限检查
  hasPermission: (permission: string | string[]) => boolean;
  hasAnyPermission: (permissions: string[]) => boolean;
  hasAllPermissions: (permissions: string[]) => boolean;
  
  // 内部方法
  setToken: (token: string) => void;
  setUser: (user: User | null) => void;
  setPermissions: (permissions: string[]) => void;
  setLoading: (loading: boolean) => void;
  reset: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      // 初始状态
      user: null,
      token: null,
      permissions: [],
      isLoading: false,
      isLoggedIn: false,

      // 登录
      login: async (credentials: LoginForm) => {
        try {
          set({ isLoading: true });
          
          const response = await authApi.login(credentials);
          const { token, user } = response.data;
          
          // 设置token和用户信息
          set({ 
            token, 
            user, 
            permissions: user.permissions,
            isLoggedIn: true,
            isLoading: false 
          });
          
          message.success('登录成功');
          return true;
        } catch (error: any) {
          message.error(error.message || '登录失败');
          set({ isLoading: false });
          return false;
        }
      },

      // 登出
      logout: () => {
        try {
          authApi.logout();
        } catch (error) {
          console.error('Logout error:', error);
        } finally {
          get().reset();
          message.success('已退出登录');
        }
      },

      // 刷新token
      refreshToken: async () => {
        try {
          const response = await authApi.refreshToken();
          const { token } = response.data;
          
          set({ token });
          return true;
        } catch (error) {
          console.error('Refresh token error:', error);
          get().logout();
          return false;
        }
      },

      // 获取用户信息
      getUserInfo: async () => {
        try {
          set({ isLoading: true });
          
          const response = await authApi.getUserInfo();
          const user = response.data;
          
          set({ 
            user, 
            permissions: user.permissions,
            isLoggedIn: true,
            isLoading: false 
          });
        } catch (error: any) {
          console.error('Get user info error:', error);
          if (error.code === 401) {
            get().logout();
          } else {
            set({ isLoading: false });
          }
        }
      },

      // 更新用户信息
      updateUserInfo: (userInfo: Partial<User>) => {
        const { user } = get();
        if (user) {
          set({ user: { ...user, ...userInfo } });
        }
      },

      // 检查单个权限
      hasPermission: (permission: string | string[]) => {
        const { permissions } = get();
        
        // 检查权限数组是否存在
        if (!permissions || !Array.isArray(permissions)) {
          return false;
        }
        
        // 超级管理员权限
        if (permissions.includes('*')) {
          return true;
        }
        
        if (Array.isArray(permission)) {
          return permission.some(p => permissions.includes(p));
        }
        
        return permissions.includes(permission);
      },

      // 检查是否有任意一个权限
      hasAnyPermission: (permissions: string[]) => {
        const { permissions: userPermissions } = get();
        
        // 检查权限数组是否存在
        if (!userPermissions || !Array.isArray(userPermissions)) {
          return false;
        }
        
        // 超级管理员权限
        if (userPermissions.includes('*')) {
          return true;
        }
        
        return permissions.some(p => userPermissions.includes(p));
      },

      // 检查是否有所有权限
      hasAllPermissions: (permissions: string[]) => {
        const { permissions: userPermissions } = get();
        
        // 检查权限数组是否存在
        if (!userPermissions || !Array.isArray(userPermissions)) {
          return false;
        }
        
        // 超级管理员权限
        if (userPermissions.includes('*')) {
          return true;
        }
        
        return permissions.every(p => userPermissions.includes(p));
      },

      // 设置token
      setToken: (token: string) => {
        set({ token });
      },

      // 设置用户信息
      setUser: (user: User | null) => {
        set({ user });
      },

      // 设置权限
      setPermissions: (permissions: string[]) => {
        set({ permissions });
      },

      // 设置加载状态
      setLoading: (loading: boolean) => {
        set({ isLoading: loading });
      },

      // 重置状态
      reset: () => {
        set({
          user: null,
          token: null,
          permissions: [],
          isLoading: false,
          isLoggedIn: false,
        });
      },
    }),
    {
      name: STORAGE_KEYS.TOKEN,
      partialize: (state) => ({
        token: state.token,
        user: state.user,
        permissions: state.permissions,
        isLoggedIn: state.isLoggedIn,
      }),
    }
  )
); 