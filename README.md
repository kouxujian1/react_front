# React Admin Dashboard

基于 React 18 + TypeScript + Ant Design 5 构建的现代化管理后台系统，支持完整的权限管理和细粒度的权限控制。

## 🚀 技术栈

- **React 18** - 现代化前端框架
- **TypeScript** - 类型安全的JavaScript
- **Ant Design 5** - 企业级UI组件库
- **React Router 6** - 路由管理
- **Zustand** - 轻量级状态管理
- **Axios** - HTTP请求库
- **React Query** - 数据获取和缓存
- **Vite** - 快速构建工具

## 📦 功能特性

### 🔐 权限管理系统
- **RBAC权限模型** - 基于角色的访问控制
- **多层级权限控制**
  - 路由级权限（页面访问控制）
  - 菜单级权限（菜单显示控制）
  - 组件级权限（按钮/组件显示控制）
  - 数据级权限（API接口权限验证）

### 🎨 界面设计
- **响应式布局** - 适配各种屏幕尺寸
- **主题切换** - 支持明暗主题切换
- **多标签页** - 支持多标签页管理
- **面包屑导航** - 清晰的页面层级导航

### 🛠️ 开发体验
- **TypeScript** - 完整的类型定义
- **代码分割** - 懒加载优化性能
- **热重载** - 开发时快速更新
- **ESLint** - 代码质量检查

## 🏗️ 项目结构

```
src/
├── components/          # 公共组件
│   ├── PermissionWrapper/  # 权限包装组件
│   └── ...
├── pages/              # 页面组件
│   ├── Login/          # 登录页
│   ├── Dashboard/      # 仪表板
│   └── System/         # 系统管理
├── layouts/            # 布局组件
│   └── BasicLayout/    # 基础布局
├── hooks/              # 自定义Hook
│   └── usePermission/  # 权限Hook
├── services/           # API服务
│   ├── request.ts      # HTTP请求封装
│   └── auth.ts         # 认证API
├── store/              # 状态管理
│   ├── authStore.ts    # 认证状态
│   └── appStore.ts     # 应用状态
├── types/              # TypeScript类型
├── utils/              # 工具函数
├── constants/          # 常量定义
└── router/             # 路由配置
```

## 🎯 权限控制示例

### 1. 组件级权限控制

```tsx
import PermissionWrapper from '@/components/PermissionWrapper';

// 单个权限控制
<PermissionWrapper permission="user:create">
  <Button type="primary">新增用户</Button>
</PermissionWrapper>

// 多权限控制（任意一个）
<PermissionWrapper permission={["user:edit", "user:delete"]} mode="any">
  <Button>编辑或删除</Button>
</PermissionWrapper>

// 多权限控制（全部需要）
<PermissionWrapper permission={["user:view", "user:export"]} mode="all">
  <Button>导出数据</Button>
</PermissionWrapper>
```

### 2. Hook方式权限控制

```tsx
import { usePermission } from '@/hooks/usePermission';

const MyComponent = () => {
  const { checkPermission, isSuperAdmin } = usePermission();
  
  const canEdit = checkPermission('user:edit');
  const isAdmin = isSuperAdmin();
  
  return (
    <div>
      {canEdit && <Button>编辑</Button>}
      {isAdmin && <Button>管理员功能</Button>}
    </div>
  );
};
```

### 3. 路由权限控制

```tsx
// 路由配置自动进行权限验证
// 未登录用户会被重定向到登录页
// 没有权限的用户无法访问对应页面
```

## 🚀 快速开始

### 环境要求

- Node.js >= 16.0.0
- npm >= 8.0.0 或 yarn >= 1.22.0

### 安装依赖

```bash
# 使用npm
npm install

# 或使用yarn
yarn install
```

### 启动开发服务器

```bash
# 使用npm
npm run dev

# 或使用yarn
yarn dev
```

启动成功后，打开浏览器访问 `http://localhost:3000`

### 默认账号

- 用户名：`admin`
- 密码：`admin123`

## 📝 构建部署

```bash
# 构建生产版本
npm run build

# 预览构建结果
npm run preview
```

## 🔧 配置说明

### 环境变量

创建 `.env.local` 文件来配置环境变量：

```env
# API接口地址
VITE_API_URL=http://localhost:8080/api

# 应用标题
VITE_APP_TITLE=React Admin

# 是否启用mock数据
VITE_USE_MOCK=true
```

### 权限配置

在 `src/constants/index.ts` 中配置权限常量：

```typescript
export const PERMISSIONS = {
  // 用户管理
  USER_VIEW: 'user:view',
  USER_CREATE: 'user:create',
  USER_EDIT: 'user:edit',
  USER_DELETE: 'user:delete',
  
  // 角色管理
  ROLE_VIEW: 'role:view',
  ROLE_CREATE: 'role:create',
  // ...
} as const;
```

## 🎨 自定义主题

在 `src/constants/index.ts` 中修改主题配置：

```typescript
export const THEME_CONFIG = {
  PRIMARY_COLOR: '#1890ff',
  SUCCESS_COLOR: '#52c41a',
  WARNING_COLOR: '#faad14',
  ERROR_COLOR: '#f5222d',
} as const;
```

## 📚 API接口

### 认证接口

```typescript
// 登录
POST /auth/login
{
  "username": "admin",
  "password": "admin123"
}

// 获取用户信息
GET /auth/user-info

// 刷新token
POST /auth/refresh

// 登出
POST /auth/logout
```

### 权限接口

```typescript
// 获取用户权限
GET /auth/permissions

// 获取菜单权限
GET /menus/tree
```

## 🤝 贡献指南

1. Fork 项目
2. 创建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启 Pull Request

## 📄 许可证

本项目基于 MIT 许可证开源。

## 🙏 致谢

- [React](https://reactjs.org/)
- [Ant Design](https://ant.design/)
- [TypeScript](https://www.typescriptlang.org/)
- [Vite](https://vitejs.dev/)

## 📞 联系方式

如有问题或建议，请提交 Issue 或 Pull Request。 