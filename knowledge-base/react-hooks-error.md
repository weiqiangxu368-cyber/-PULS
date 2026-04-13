# React hooks 调用错误 - "Invalid hook call" / "Cannot read properties of null (reading 'useCallback')"

## 问题现象

### 错误信息
```
Warning: Invalid hook call. Hooks can only be called inside of the body of a function component.
This could happen for one of the following reasons:
1. You might have mismatching versions of React and the renderer
2. You might be breaking the Rules of Hooks
3. You might have more than one copy of React in the same app

TypeError: Cannot read properties of null (reading 'useCallback')
    at Object.useCallback (chunk-FV57N3A7.js?v=xxx:1090:29)
    at useStore (zustand.js?v=xxx:38:26)
    at useBoundStore (zustand.js?v=xxx:46:39)
    at LoginPage (pages/login/index.tsx:48:18)
```

### 具体表现
1. 页面白屏，控制台报错
2. 使用 zustand 状态管理的组件无法渲染
3. Vite 开发环境下出现，生产构建可能正常

## 问题根因

### 核心原因
**Vite 依赖预构建 + pnpm workspace 导致的 React 多实例问题**

1. **Vite 预构建机制**：Vite 会将依赖预构建到 `node_modules/.vite/deps/` 目录
2. **版本缓存**：预构建的文件带有版本号（如 `?v=b075405d`），浏览器可能缓存旧版本
3. **多 React 实例**：zustand 内部调用 `React.useCallback` 时，可能获取到不同的 React 实例
4. **pnpm workspace**：多包项目结构增加了依赖解析的复杂性

### 错误链路
```
zustand useStore()
  → React.useCallback()
    → React 实例为 null（因为获取到了另一个 React 实例）
      → TypeError: Cannot read properties of null
```

## 解决方案

### 方案一：使用 React Context 替代 zustand（推荐）

**适用场景**：中小型项目，状态管理需求简单

**优点**：
- 无第三方依赖
- 与 React 深度集成
- 不会出现多实例问题

**实现步骤**：

1. 创建 Context 和 Provider

```tsx
// src/stores/user.tsx
import Taro from '@tarojs/taro'
import { createContext, useContext, useState, useEffect, ReactNode } from 'react'

interface UserState {
  userInfo: UserInfo | null
  token: string
  isLoggedIn: boolean
  setUserInfo: (info: UserInfo) => void
  setToken: (token: string) => void
  logout: () => void
}

const UserContext = createContext<UserState | undefined>(undefined)

export function UserProvider({ children }: { children: ReactNode }) {
  const [userInfo, setUserInfoState] = useState<UserInfo | null>(null)
  const [token, setTokenState] = useState<string>('')

  useEffect(() => {
    // 从本地存储恢复状态
    const savedToken = Taro.getStorageSync('token')
    const savedUserInfo = Taro.getStorageSync('userInfo')
    if (savedToken) setTokenState(savedToken)
    if (savedUserInfo) setUserInfoState(savedUserInfo)
  }, [])

  const setUserInfo = (info: UserInfo) => {
    Taro.setStorageSync('userInfo', info)
    setUserInfoState(info)
  }

  const setToken = (newToken: string) => {
    Taro.setStorageSync('token', newToken)
    setTokenState(newToken)
  }

  const logout = () => {
    Taro.removeStorageSync('token')
    Taro.removeStorageSync('userInfo')
    setUserInfoState(null)
    setTokenState('')
  }

  return (
    <UserContext.Provider
      value={{
        userInfo,
        token,
        isLoggedIn: !!token,
        setUserInfo,
        setToken,
        logout,
      }}
    >
      {children}
    </UserContext.Provider>
  )
}

export function useUserStore<T>(selector: (state: UserState) => T): T {
  const context = useContext(UserContext)
  if (!context) {
    throw new Error('useUserStore must be used within a UserProvider')
  }
  return selector(context)
}
```

2. 在应用入口添加 Provider

```tsx
// src/app.tsx
import { UserProvider } from '@/stores/user';
import { PropsWithChildren } from 'react';
import { LucideTaroProvider } from 'lucide-react-taro';
import '@/app.css';
import { Preset } from './presets';

const App = ({ children }: PropsWithChildren) => {
  return (
    <LucideTaroProvider defaultColor="#000" defaultSize={24}>
      <UserProvider>
        <Preset>{children}</Preset>
      </UserProvider>
    </LucideTaroProvider>
  );
};

export default App;
```

3. 组件中使用

```tsx
// 页面组件
import { useUserStore } from '@/stores/user'

const LoginPage = () => {
  const setToken = useUserStore((state) => state.setToken)
  const setUserInfo = useUserStore((state) => state.setUserInfo)
  
  // 使用方式与 zustand 完全一致
}
```

### 方案二：配置 Vite dedupe（部分有效）

**适用场景**：必须使用 zustand 的情况

```typescript
// config/index.ts
export default defineConfig({
  optimizeDeps: {
    include: ['react', 'react-dom', 'zustand', 'zustand/middleware'],
    force: true  // 强制重新预构建
  },
  resolve: {
    dedupe: ['react', 'react-dom', 'zustand', 'zustand/middleware']
  }
})
```

**注意**：此方案在某些情况下可能无效，因为浏览器缓存问题难以完全解决。

### 方案三：清除缓存（临时方案）

```bash
# 清除 Vite 预构建缓存
rm -rf node_modules/.vite
rm -rf node_modules/.cache

# 重新启动开发服务器
pnpm dev
```

**浏览器端操作**：
- Windows/Linux: `Ctrl + Shift + R` 强制刷新
- Mac: `Cmd + Shift + R` 强制刷新

## 验证方法

1. **检查控制台**：确认无 "Invalid hook call" 错误
2. **检查页面渲染**：登录页面正常显示
3. **检查状态管理**：登录/登出功能正常

```bash
# 验证命令
pnpm validate  # TypeScript + ESLint 检查

# 检查浏览器日志
tail -n 50 /app/work/logs/bypass/console.log | grep -iE "error|hook"
```

## 相关文件

- `src/stores/user.tsx` - 状态管理
- `src/app.tsx` - 应用入口
- `config/index.ts` - Vite 配置
- `src/index.html` - HTML 模板
- `.npmrc` - pnpm 配置

## 预防措施

1. **使用 React Context**：对于简单状态管理，优先使用 Context
2. **避免混用状态管理库**：统一使用一种方案
3. **定期清理缓存**：开发过程中遇到奇怪问题时先清缓存
4. **添加缓存控制**：在 HTML 中添加禁用缓存 meta 标签

```html
<meta http-equiv="Cache-Control" content="no-cache, no-store, must-revalidate">
<meta http-equiv="Pragma" content="no-cache">
<meta http-equiv="Expires" content="0">
```

## 参考资料

- [React Hooks 规则](https://react.dev/warnings/invalid-hook-call-warning)
- [Vite 依赖预构建](https://vitejs.dev/guide/dep-pre-bundling)
- [pnpm workspace](https://pnpm.io/workspaces)
- [zustand 多实例问题讨论](https://github.com/pmndrs/zustand/discussions/236)

## 问题时间线

1. **发现问题**：登录页面白屏，控制台报 hook 错误
2. **初步尝试**：配置 Vite dedupe，无效
3. **深入分析**：发现是 zustand 获取到不同的 React 实例
4. **最终解决**：使用 React Context 替代 zustand

## 总结

这是一个典型的**构建工具 + 包管理器 + 第三方库**三者组合产生的问题。解决思路：

1. **先识别问题**：从错误信息定位到 hooks 调用
2. **分析根因**：检查依赖版本、构建配置
3. **尝试方案**：从简单到复杂逐一尝试
4. **验证效果**：确认问题彻底解决

**核心教训**：在 pnpm workspace + Vite 环境下，状态管理库的选择需要特别注意 React 实例问题。
