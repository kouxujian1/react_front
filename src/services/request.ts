import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import { message } from 'antd';
import { ApiResponse } from '@/types';
import { APP_CONFIG, HTTP_STATUS, BUSINESS_CODE } from '@/constants';
import { useAuthStore } from '@/store/authStore';

// 创建axios实例
const request: AxiosInstance = axios.create({
  baseURL: APP_CONFIG.apiUrl,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 请求拦截器
request.interceptors.request.use(
  (config) => {
    // 添加token
    const token = useAuthStore.getState().token;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    // 添加时间戳防止缓存
    if (config.method === 'get') {
      config.params = {
        ...config.params,
        _t: Date.now(),
      };
    }
    
    return config;
  },
  (error) => {
    console.error('Request error:', error);
    return Promise.reject(error);
  }
);

// 响应拦截器
request.interceptors.response.use(
  (response: AxiosResponse<ApiResponse>) => {
    const { data } = response;
    const { code, message: msg, success } = data;
    
    // 如果是文件下载等特殊请求，直接返回
    if (response.config.responseType === 'blob') {
      return response;
    }
    
    // 业务成功
    if (success || code === BUSINESS_CODE.SUCCESS) {
      return data;
    }
    
    // 业务失败
    const errorMessage = msg || '请求失败';
    message.error(errorMessage);
    
    return Promise.reject(new Error(errorMessage));
  },
  (error) => {
    const { response, message: errorMessage } = error;
    
    if (response) {
      const { status, data } = response;
      
      switch (status) {
        case HTTP_STATUS.UNAUTHORIZED:
          message.error('登录已过期，请重新登录');
          useAuthStore.getState().logout();
          break;
          
        case HTTP_STATUS.FORBIDDEN:
          message.error('没有权限访问该资源');
          break;
          
        case HTTP_STATUS.NOT_FOUND:
          message.error('请求的资源不存在');
          break;
          
        case HTTP_STATUS.INTERNAL_SERVER_ERROR:
          message.error('服务器内部错误');
          break;
          
        default:
          const msg = data?.message || `请求失败 (${status})`;
          message.error(msg);
      }
    } else if (errorMessage === 'Network Error') {
      message.error('网络连接失败，请检查网络设置');
    } else if (errorMessage && errorMessage.includes('timeout')) {
      message.error('请求超时，请稍后重试');
    } else {
      message.error(errorMessage || '未知错误');
    }
    
    return Promise.reject(error);
  }
);

// 封装常用请求方法
export const http = {
  get: <T = any>(url: string, config?: AxiosRequestConfig): Promise<ApiResponse<T>> => {
    return request.get(url, config);
  },
  
  post: <T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<ApiResponse<T>> => {
    return request.post(url, data, config);
  },
  
  put: <T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<ApiResponse<T>> => {
    return request.put(url, data, config);
  },
  
  delete: <T = any>(url: string, config?: AxiosRequestConfig): Promise<ApiResponse<T>> => {
    return request.delete(url, config);
  },
  
  patch: <T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<ApiResponse<T>> => {
    return request.patch(url, data, config);
  },
  
  // 文件上传
  upload: <T = any>(url: string, formData: FormData, config?: AxiosRequestConfig): Promise<ApiResponse<T>> => {
    return request.post(url, formData, {
      ...config,
      headers: {
        'Content-Type': 'multipart/form-data',
        ...config?.headers,
      },
    });
  },
  
  // 文件下载
  download: (url: string, config?: AxiosRequestConfig): Promise<AxiosResponse> => {
    return request.get(url, {
      ...config,
      responseType: 'blob',
    });
  },
};

export default request; 