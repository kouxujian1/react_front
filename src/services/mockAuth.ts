import { LoginForm, User, ApiResponse } from '@/types';

// 模拟用户数据
const mockUsers: Record<string, { password: string; user: User }> = {
  admin: {
    password: 'admin123',
    user: {
      id: '1',
      username: 'admin',
      nickname: '系统管理员',
      email: 'admin@example.com',
      phone: '13800138000',
      status: 'active',
      roles: [
        {
          id: '1',
          name: '超级管理员',
          code: 'super_admin',
          description: '系统超级管理员',
          status: 'active',
          permissions: [],
          createTime: '2024-01-01 00:00:00',
          updateTime: '2024-01-01 00:00:00',
        },
      ],
      permissions: [
        '*', // 超级管理员拥有所有权限
        'dashboard:view',
        'system:view',
        'user:view',
        'user:create',
        'user:edit',
        'user:delete',
        'user:export',
        'role:view',
        'role:create',
        'role:edit',
        'role:delete',
        'permission:view',
        'permission:create',
        'permission:edit',
        'permission:delete',
      ],
      createTime: '2024-01-01 00:00:00',
      updateTime: '2024-01-01 00:00:00',
    },
  },
  user01: {
    password: 'user123',
    user: {
      id: '2',
      username: 'user01',
      nickname: '普通用户',
      email: 'user01@example.com',
      phone: '13800138001',
      status: 'active',
      roles: [
        {
          id: '2',
          name: '普通用户',
          code: 'user',
          description: '普通用户角色',
          status: 'active',
          permissions: [],
          createTime: '2024-01-01 00:00:00',
          updateTime: '2024-01-01 00:00:00',
        },
      ],
      permissions: [
        'dashboard:view',
        'user:view', // 只有查看权限，没有增删改权限
      ],
      createTime: '2024-01-01 00:00:00',
      updateTime: '2024-01-01 00:00:00',
    },
  },
};

// 生成模拟token
const generateToken = (username: string): string => {
  return `mock_token_${username}_${Date.now()}`;
};

// 模拟API延迟
const mockDelay = (ms: number = 800): Promise<void> => {
  return new Promise(resolve => setTimeout(resolve, ms));
};

export const mockAuthApi = {
  // 模拟登录
  login: async (credentials: LoginForm): Promise<ApiResponse<{ token: string; user: User }>> => {
    await mockDelay();
    
    const { username, password } = credentials;
    const userRecord = mockUsers[username];
    
    if (!userRecord || userRecord.password !== password) {
      throw new Error('用户名或密码错误');
    }
    
    const token = generateToken(username);
    
    return {
      code: 0,
      message: '登录成功',
      data: {
        token,
        user: userRecord.user,
      },
      success: true,
    };
  },

  // 模拟登出
  logout: async (): Promise<ApiResponse<null>> => {
    await mockDelay(300);
    
    return {
      code: 0,
      message: '登出成功',
      data: null,
      success: true,
    };
  },

  // 模拟刷新token
  refreshToken: async (): Promise<ApiResponse<{ token: string }>> => {
    await mockDelay(500);
    
    const token = generateToken('refresh');
    
    return {
      code: 0,
      message: '刷新成功',
      data: { token },
      success: true,
    };
  },

  // 模拟获取用户信息
  getUserInfo: async (): Promise<ApiResponse<User>> => {
    await mockDelay(300);
    
    // 从localStorage获取当前用户信息（简化处理）
    const authState = localStorage.getItem('admin_token');
    if (authState) {
      try {
        const parsed = JSON.parse(authState);
        if (parsed.state?.user) {
          return {
            code: 0,
            message: '获取成功',
            data: parsed.state.user,
            success: true,
          };
        }
      } catch (error) {
        console.error('Parse auth state error:', error);
      }
    }
    
    // 如果没有找到用户信息，返回默认管理员
    return {
      code: 0,
      message: '获取成功',
      data: mockUsers.admin.user,
      success: true,
    };
  },
}; 