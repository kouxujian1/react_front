import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { MenuItem, BreadcrumbItem, ThemeMode, LayoutConfig } from '@/types';
import { STORAGE_KEYS } from '@/constants';

interface AppState {
  // 布局状态
  collapsed: boolean;
  theme: ThemeMode;
  primaryColor: string;
  fixedHeader: boolean;
  fixedSider: boolean;
  multiTab: boolean;
  
  // 菜单和导航
  menus: MenuItem[];
  breadcrumb: BreadcrumbItem[];
  currentPath: string;
  openKeys: string[];
  selectedKeys: string[];
  
  // 多标签页
  tabs: Array<{
    key: string;
    title: string;
    path: string;
    closable?: boolean;
  }>;
  activeTabKey: string;
  
  // 全局状态
  loading: boolean;
  
  // 操作方法
  toggleCollapsed: () => void;
  setTheme: (theme: ThemeMode) => void;
  setPrimaryColor: (color: string) => void;
  setFixedHeader: (fixed: boolean) => void;
  setFixedSider: (fixed: boolean) => void;
  setMultiTab: (enable: boolean) => void;
  updateLayoutConfig: (config: Partial<LayoutConfig>) => void;
  
  // 菜单操作
  setMenus: (menus: MenuItem[]) => void;
  updateBreadcrumb: (breadcrumb: BreadcrumbItem[]) => void;
  setCurrentPath: (path: string) => void;
  setOpenKeys: (keys: string[]) => void;
  setSelectedKeys: (keys: string[]) => void;
  
  // 标签页操作
  addTab: (tab: { key: string; title: string; path: string; closable?: boolean }) => void;
  removeTab: (key: string) => void;
  setActiveTab: (key: string) => void;
  clearTabs: () => void;
  
  // 全局操作
  setLoading: (loading: boolean) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      // 初始布局状态
      collapsed: false,
      theme: 'light',
      primaryColor: '#1890ff',
      fixedHeader: true,
      fixedSider: true,
      multiTab: true,
      
      // 初始菜单和导航状态
      menus: [],
      breadcrumb: [],
      currentPath: '/',
      openKeys: [],
      selectedKeys: [],
      
      // 初始标签页状态
      tabs: [
        { key: '/dashboard', title: '仪表板', path: '/dashboard', closable: false }
      ],
      activeTabKey: '/dashboard',
      
      // 初始全局状态
      loading: false,
      
      // 切换侧边栏折叠状态
      toggleCollapsed: () => {
        set((state) => ({ collapsed: !state.collapsed }));
      },
      
      // 设置主题
      setTheme: (theme: ThemeMode) => {
        set({ theme });
      },
      
      // 设置主色调
      setPrimaryColor: (color: string) => {
        set({ primaryColor: color });
      },
      
      // 设置固定头部
      setFixedHeader: (fixed: boolean) => {
        set({ fixedHeader: fixed });
      },
      
      // 设置固定侧边栏
      setFixedSider: (fixed: boolean) => {
        set({ fixedSider: fixed });
      },
      
      // 设置多标签页
      setMultiTab: (enable: boolean) => {
        set({ multiTab: enable });
      },
      
      // 更新布局配置
      updateLayoutConfig: (config: Partial<LayoutConfig>) => {
        set((state) => ({
          ...state,
          ...config,
        }));
      },
      
      // 设置菜单
      setMenus: (menus: MenuItem[]) => {
        set({ menus });
      },
      
      // 更新面包屑
      updateBreadcrumb: (breadcrumb: BreadcrumbItem[]) => {
        set({ breadcrumb });
      },
      
      // 设置当前路径
      setCurrentPath: (path: string) => {
        set({ currentPath: path });
      },
      
      // 设置展开的菜单键
      setOpenKeys: (keys: string[]) => {
        set({ openKeys: keys });
      },
      
      // 设置选中的菜单键
      setSelectedKeys: (keys: string[]) => {
        set({ selectedKeys: keys });
      },
      
      // 添加标签页
      addTab: (tab) => {
        const { tabs } = get();
        const existingTab = tabs.find(t => t.key === tab.key);
        
        if (!existingTab) {
          set({
            tabs: [...tabs, tab],
            activeTabKey: tab.key,
          });
        } else {
          set({ activeTabKey: tab.key });
        }
      },
      
      // 移除标签页
      removeTab: (key: string) => {
        const { tabs, activeTabKey } = get();
        const newTabs = tabs.filter(tab => tab.key !== key);
        
        let newActiveKey = activeTabKey;
        if (activeTabKey === key && newTabs.length > 0) {
          // 如果关闭的是当前活跃标签页，激活最后一个标签页
          newActiveKey = newTabs[newTabs.length - 1].key;
        }
        
        set({
          tabs: newTabs,
          activeTabKey: newActiveKey,
        });
      },
      
      // 设置活跃标签页
      setActiveTab: (key: string) => {
        set({ activeTabKey: key });
      },
      
      // 清空所有标签页（除了首页）
      clearTabs: () => {
        const { tabs } = get();
        const homeTabs = tabs.filter(tab => !tab.closable);
        set({
          tabs: homeTabs,
          activeTabKey: homeTabs.length > 0 ? homeTabs[0].key : '',
        });
      },
      
      // 设置全局加载状态
      setLoading: (loading: boolean) => {
        set({ loading });
      },
    }),
    {
      name: STORAGE_KEYS.LAYOUT_CONFIG,
      partialize: (state) => ({
        collapsed: state.collapsed,
        theme: state.theme,
        primaryColor: state.primaryColor,
        fixedHeader: state.fixedHeader,
        fixedSider: state.fixedSider,
        multiTab: state.multiTab,
        openKeys: state.openKeys,
        tabs: state.tabs,
        activeTabKey: state.activeTabKey,
      }),
    }
  )
); 