# 安装指南

## 快速开始

### 1. 克隆项目

```bash
git clone <repository-url>
cd react-admin-dashboard
```

### 2. 安装依赖

推荐使用 npm 或 yarn 安装依赖：

```bash
# 使用 npm
npm install

# 或使用 yarn
yarn install

# 或使用 pnpm
pnpm install
```

### 3. 环境配置

复制环境变量文件并根据需要修改：

```bash
cp .env.example .env.local
```

编辑 `.env.local` 文件：

```env
# API接口地址
VITE_API_URL=http://localhost:8080/api

# 应用标题
VITE_APP_TITLE=React Admin

# 是否启用mock数据
VITE_USE_MOCK=true
```

### 4. 启动开发服务器

```bash
npm run dev
```

访问 http://localhost:3000

### 5. 默认登录信息

- 用户名：`admin`
- 密码：`admin123`

## 生产部署

### 1. 构建项目

```bash
npm run build
```

### 2. 预览构建结果

```bash
npm run preview
```

### 3. 部署到服务器

将 `dist` 目录下的文件部署到 Web 服务器即可。

## 常见问题

### Q: 依赖安装失败？

A: 尝试以下解决方案：
1. 清除 npm 缓存：`npm cache clean --force`
2. 删除 node_modules 和 package-lock.json，重新安装
3. 使用淘宝镜像：`npm config set registry https://registry.npmmirror.com`

### Q: 启动时端口被占用？

A: 修改 vite.config.ts 中的端口配置或使用其他端口：
```bash
npm run dev -- --port 3001
```

### Q: 如何配置API接口？

A: 
1. 修改 `.env.local` 文件中的 `VITE_API_URL`
2. 或修改 `src/constants/index.ts` 中的 `APP_CONFIG.apiUrl`

### Q: 如何添加新的权限？

A: 
1. 在 `src/constants/index.ts` 的 `PERMISSIONS` 中添加新权限
2. 在组件中使用 `PermissionWrapper` 或 `usePermission` Hook
3. 确保后端API返回对应的权限数据

## 目录结构说明

```
src/
├── components/          # 公共组件
│   ├── PermissionWrapper/  # 权限包装组件
│   └── ...
├── pages/              # 页面组件
│   ├── Login/          # 登录页面
│   ├── Dashboard/      # 仪表板页面
│   └── System/         # 系统管理页面
├── layouts/            # 布局组件
│   └── BasicLayout/    # 基础布局
├── hooks/              # 自定义Hook
│   └── usePermission/  # 权限检查Hook
├── services/           # API服务层
│   ├── request.ts      # HTTP请求封装
│   └── auth.ts         # 认证相关API
├── store/              # 状态管理
│   ├── authStore.ts    # 认证状态管理
│   └── appStore.ts     # 应用状态管理
├── types/              # TypeScript类型定义
├── constants/          # 常量配置
├── router/             # 路由配置
└── utils/              # 工具函数
```

## 开发建议

1. **遵循TypeScript规范**：充分利用类型系统，避免使用 `any`
2. **组件职责单一**：每个组件只负责一个功能
3. **权限控制**：所有需要权限控制的地方都应该使用权限组件或Hook
4. **API封装**：所有API请求都应该通过services层进行封装
5. **状态管理**：合理使用Zustand进行状态管理，避免prop drilling

## 扩展开发

### 添加新页面

1. 在 `src/pages/` 下创建新的页面组件
2. 在 `src/router/index.tsx` 中添加路由配置
3. 在布局组件中添加菜单项（如需要）
4. 配置相应的权限控制

### 添加新的权限

1. 在 `src/constants/index.ts` 的 `PERMISSIONS` 中定义权限常量
2. 在需要权限控制的地方使用 `PermissionWrapper` 组件
3. 确保后端返回对应的权限数据

### 自定义主题

修改 `src/constants/index.ts` 中的 `THEME_CONFIG` 配置。 