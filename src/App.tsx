import React, { useEffect } from 'react';
import { RouterProvider } from 'react-router-dom';
import { ConfigProvider, theme } from 'antd';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import zhCN from 'antd/locale/zh_CN';
import dayjs from 'dayjs';
import 'dayjs/locale/zh-cn';

import { useAuthStore } from '@/store/authStore';
import { useAppStore } from '@/store/appStore';
import router from '@/router';

// 设置dayjs中文
dayjs.locale('zh-cn');

// 创建QueryClient实例
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 3,
      staleTime: 5 * 60 * 1000, // 5分钟
      refetchOnWindowFocus: false,
    },
  },
});

const App: React.FC = () => {
  const { theme: appTheme, primaryColor } = useAppStore();
  const { token, getUserInfo } = useAuthStore();

  // 应用初始化
  useEffect(() => {
    // 如果有token，获取用户信息
    if (token) {
      getUserInfo();
    }
  }, [token, getUserInfo]);

  // 主题配置
  const themeConfig = {
    algorithm: appTheme === 'dark' ? theme.darkAlgorithm : theme.defaultAlgorithm,
    token: {
      colorPrimary: primaryColor,
    },
  };

  return (
    <QueryClientProvider client={queryClient}>
      <ConfigProvider 
        locale={zhCN} 
        theme={themeConfig}
        componentSize="middle"
      >
        <RouterProvider router={router} />
      </ConfigProvider>
    </QueryClientProvider>
  );
};

export default App; 