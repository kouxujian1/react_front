import React from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  Layout,
  Menu,
  Avatar,
  Dropdown,
  Button,
  Breadcrumb,
  theme,
  Spin,
  MenuProps,
} from 'antd';
import {
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  UserOutlined,
  LogoutOutlined,
  DashboardOutlined,
  UserAddOutlined,
  TeamOutlined,
  SettingOutlined,
} from '@ant-design/icons';
import { useAuthStore } from '@/store/authStore';
import { useAppStore } from '@/store/appStore';

const { Header, Sider, Content } = Layout;

const BasicLayout: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { token } = theme.useToken();
  
  const { user, logout, isLoading, hasPermission } = useAuthStore();
  const { collapsed, toggleCollapsed } = useAppStore();

  // 根据权限过滤菜单项
  const filterMenuByPermission = (items: any[]): any[] => {
    return items.filter(item => {
      // 如果有子菜单，先过滤子菜单
      if (item.children) {
        const filteredChildren = filterMenuByPermission(item.children);
        if (filteredChildren.length === 0) {
          return false; // 如果没有可访问的子菜单，隐藏父菜单
        }
        item.children = filteredChildren;
      }
      
      // 检查权限
      if (item.permission) {
        return hasPermission(item.permission);
      }
      
      // 没有设置权限要求的菜单项默认显示（如仪表板）
      return true;
    });
  };

  // 菜单配置
  const allMenuItems = [
    {
      key: '/dashboard',
      icon: <DashboardOutlined />,
      label: '仪表板',
      permission: 'dashboard:view',
    },
    {
      key: '/system',
      icon: <SettingOutlined />,
      label: '系统管理',
      permission: 'system:view',
      children: [
        {
          key: '/system/users',
          icon: <UserOutlined />,
          label: '用户管理',
          permission: 'user:view',
        },
        {
          key: '/system/roles',
          icon: <TeamOutlined />,
          label: '角色管理',
          permission: 'role:view',
        },
        {
          key: '/system/permissions',
          icon: <UserAddOutlined />,
          label: '权限管理',
          permission: 'permission:view',
        },
      ],
    },
  ];

  // 根据权限过滤菜单
  const menuItems = filterMenuByPermission(allMenuItems);

  // 处理菜单点击
  const handleMenuClick = ({ key }: { key: string }) => {
    navigate(key);
  };

  // 用户下拉菜单
  const userMenuItems: MenuProps['items'] = [
    {
      key: 'profile',
      icon: <UserOutlined />,
      label: '个人中心',
    },
    {
      key: 'settings',
      icon: <SettingOutlined />,
      label: '个人设置',
    },
    {
      type: 'divider',
    },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: '退出登录',
      onClick: logout,
    },
  ];

  // 生成面包屑
  const generateBreadcrumb = (pathname: string) => {
    const pathMap: Record<string, string> = {
      '/dashboard': '仪表板',
      '/system': '系统管理',
      '/system/users': '用户管理',
      '/system/roles': '角色管理',
      '/system/permissions': '权限管理',
    };

    const pathSegments = pathname.split('/').filter(Boolean);
    const breadcrumbItems = [{ title: '首页', href: '/dashboard' }];

    let currentPath = '';
    pathSegments.forEach(segment => {
      currentPath += `/${segment}`;
      if (pathMap[currentPath]) {
        breadcrumbItems.push({ title: pathMap[currentPath] });
      }
    });

    return breadcrumbItems;
  };

  if (isLoading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh' 
      }}>
        <Spin size="large" />
      </div>
    );
  }

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider
        trigger={null}
        collapsible
        collapsed={collapsed}
        style={{
          overflow: 'auto',
          height: '100vh',
          position: 'fixed',
          left: 0,
          top: 0,
          bottom: 0,
        }}
      >
        <div 
          style={{
            height: '64px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'rgba(255, 255, 255, 0.1)',
            margin: '16px',
            borderRadius: '8px',
            color: '#fff',
            fontSize: '18px',
            fontWeight: 'bold',
          }}
        >
          {collapsed ? 'RA' : 'React Admin'}
        </div>
        
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems}
          onClick={handleMenuClick}
        />
      </Sider>

      <Layout style={{ marginLeft: collapsed ? 80 : 200, transition: 'all 0.2s' }}>
        <Header
          style={{
            padding: 0,
            background: token.colorBgContainer,
            borderBottom: `1px solid ${token.colorBorder}`,
            position: 'fixed',
            top: 0,
            right: 0,
            left: collapsed ? 80 : 200,
            zIndex: 1000,
            transition: 'all 0.2s',
          }}
        >
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center',
            padding: '0 24px',
            height: '64px',
          }}>
            <Button
              type="text"
              icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
              onClick={toggleCollapsed}
              style={{
                fontSize: '16px',
                width: 64,
                height: 64,
              }}
            />
            
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
                <div style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                  <Avatar src={user?.avatar} icon={<UserOutlined />} />
                  <span style={{ marginLeft: 8 }}>{user?.nickname || user?.username || '用户'}</span>
                </div>
              </Dropdown>
            </div>
          </div>
        </Header>

        <div style={{ 
          padding: '16px 24px',
          marginTop: 64,
          background: token.colorBgContainer,
          borderBottom: `1px solid ${token.colorBorder}`,
        }}>
          <Breadcrumb items={generateBreadcrumb(location.pathname)} />
        </div>

        <Content
          style={{
            margin: '24px',
            padding: 24,
            minHeight: 280,
            background: token.colorBgContainer,
            borderRadius: token.borderRadiusLG,
          }}
        >
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
};

export default BasicLayout; 