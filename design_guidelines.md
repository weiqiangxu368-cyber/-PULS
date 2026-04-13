# 高校招就处小程序设计规范

## 1. 品牌定位

**应用定位**：高校就业服务管理平台，连接学生、企业、二级学院、招就处四端
**设计风格**：现代简约专业风 - 干净清爽、科技感、层次清晰
**目标用户**：高校毕业生、招聘企业、学院辅导员、招就处管理员

---

## 2. 配色方案

### 主色板（蓝色系 - 专业可信）

| 用途 | 色值 | Tailwind 类名 | 说明 |
|------|------|---------------|------|
| 主色 | `#2563EB` | `bg-blue-600` / `text-blue-600` | 核心品牌色，用于主按钮、导航高亮 |
| 主色深 | `#1D4ED8` | `bg-blue-700` | 悬停态、强调态 |
| 主色浅 | `#3B82F6` | `bg-blue-500` | 交互色、链接 |
| 主色背景 | `#EFF6FF` | `bg-blue-50` | 浅蓝背景、选中态背景 |

### 中性色（灰度层次）

| 用途 | 色值 | Tailwind 类名 | 说明 |
|------|------|---------------|------|
| 标题文字 | `#111827` | `text-gray-900` | H1/H2 标题 |
| 正文文字 | `#374151` | `text-gray-700` | 正文内容 |
| 辅助文字 | `#6B7280` | `text-gray-500` | 说明文字、时间戳 |
| 占位文字 | `#9CA3AF` | `text-gray-400` | 输入提示 |
| 边框分割 | `#E5E7EB` | `border-gray-200` | 分割线、边框 |
| 背景灰色 | `#F3F4F6` | `bg-gray-100` | 页面背景、禁用态 |
| 纯白背景 | `#FFFFFF` | `bg-white` | 卡片背景 |

### 语义色

| 用途 | 色值 | Tailwind 类名 |
|------|------|---------------|
| 成功/通过 | `#10B981` | `bg-green-500` / `text-green-500` |
| 警告/待处理 | `#F59E0B` | `bg-amber-500` / `text-amber-500` |
| 错误/拒绝 | `#EF4444` | `bg-red-500` / `text-red-500` |
| 信息提示 | `#3B82F6` | `bg-blue-500` / `text-blue-500` |

---

## 3. 字体规范

| 层级 | 字号 | Tailwind 类名 | 字重 | 用途 |
|------|------|---------------|------|------|
| H1 | 24px | `text-2xl` | `font-bold` | 页面标题 |
| H2 | 20px | `text-xl` | `font-semibold` | 模块标题 |
| H3 | 18px | `text-lg` | `font-semibold` | 卡片标题 |
| Body | 16px | `text-base` | `font-normal` | 正文内容 |
| Body-Small | 14px | `text-sm` | `font-normal` | 辅助信息 |
| Caption | 12px | `text-xs` | `font-normal` | 标签、时间 |

---

## 4. 间距系统

### 页面边距
- 页面左右边距：`px-4` (16px)
- 页面顶部边距：`pt-4` (16px)
- 列表项底部间距：`mb-4` (16px)

### 卡片内边距
- 标准卡片：`p-4` (16px)
- 紧凑卡片：`p-3` (12px)
- 宽松卡片：`p-6` (24px)

### 组件间距
- 使用 `gap-2` / `gap-3` / `gap-4` 代替 margin，便于 flex 布局

---

## 5. 组件使用原则

### 组件选型约束（CRITICAL）

**优先使用 `@/components/ui/*` 中的组件，禁止用 View/Text 手搓通用 UI**

| 组件类型 | 导入路径 | 典型场景 |
|----------|----------|----------|
| 按钮 | `@/components/ui/button` | 主次操作、表单提交 |
| 输入框 | `@/components/ui/input` | 搜索、表单输入 |
| 文本域 | `@/components/ui/textarea` | 多行输入、描述 |
| 卡片 | `@/components/ui/card` | 信息展示、列表项容器 |
| 标签 | `@/components/ui/badge` | 状态标识、数量标记 |
| 开关 | `@/components/ui/switch` | 布尔设置项 |
| 弹窗 | `@/components/ui/dialog` | 确认框、表单弹层 |
| 抽屉 | `@/components/ui/drawer` | 底部弹出面板 |
| 标签页 | `@/components/ui/tabs` | 内容分类切换 |
| 吐司 | `@/components/ui/toast` | 操作反馈提示 |
| 进度条 | `@/components/ui/progress` | 上传进度、完成度 |
| 选择器 | `@/components/ui/select` | 下拉选择、筛选 |

**禁止行为**：
- ❌ 用 `View + className` 手写按钮样式
- ❌ 用 `View + border` 手写卡片容器
- ❌ 用 `View + Text` 手写输入框外观
- ❌ 用 `View` 拼标签页切换 UI

**允许例外**：
- ✅ 容器布局使用 `View`
- ✅ 文本展示使用 `Text`
- ✅ 组件库缺失的原生能力（如 Camera、Canvas）使用 `@tarojs/components`

---

## 6. 圆角规范

| 场景 | 圆角值 | Tailwind 类名 |
|------|--------|---------------|
| 按钮 | 8px | `rounded-lg` |
| 卡片 | 12px | `rounded-xl` |
| 输入框 | 8px | `rounded-lg` |
| 标签徽章 | 9999px | `rounded-full` |
| 图片/头像 | 50% | `rounded-full` |

---

## 7. 阴影规范

| 场景 | Tailwind 类名 | 说明 |
|------|---------------|------|
| 卡片悬浮 | `shadow-sm` | 轻微阴影，提升层次 |
| 弹窗遮罩 | `shadow-lg` | 强调弹出层 |
| 无阴影 | `shadow-none` | 扁平化场景 |

---

## 8. 导航结构（待确认后配置）

### TabBar 页面（四端统一入口）

根据用户角色不同，首页显示不同入口：
- **学生端**：首页、岗位、AI工具、我的
- **企业端**：首页、岗位管理、AI助手、我的
- **学院端**：首页、学生数据、招聘会、我的
- **招就处**：首页、数据看板、招聘会、系统管理

**图标生成**：
```bash
npx taro-lucide-tabbar Home Briefcase Sparkles User -c "#9CA3AF" -a "#2563EB" -o ./src/assets/tabbar -s 81
```

### 页面跳转规范
- TabBar 内切换：`Taro.switchTab()`
- 普通页面跳转：`Taro.navigateTo()`
- 返回上级：`Taro.navigateBack()`

---

## 9. 小程序约束

### 包体积
- 主包限制：2MB
- 分包限制：每个分包 2MB，总计 20MB
- 图片资源：使用对象存储，不打入包内

### 性能优化
- 列表长度超过 50 项时使用虚拟列表
- 避免在滚动回调中频繁 setState
- 图片使用 lazy-load 懒加载

### 空状态/加载态
- 空状态：使用 `@/components/ui/card` + 居中图标 + 提示文字
- 加载态：使用 `@/components/ui/skeleton` 骨架屏
- 下拉刷新：使用 `Taro.startPullDownRefresh()` + `onPullDownRefresh`

---

## 10. 公共组件规范

### 10.1 底部 TabBar

**配置规范**：
```typescript
// src/app.config.ts
tabBar: {
  color: '#9CA3AF',              // 未选中文字颜色
  selectedColor: '#2563EB',       // 选中文字颜色（主色）
  backgroundColor: '#FFFFFF',     // 背景色（白色）
  borderStyle: 'white',           // 上边框颜色
  list: [
    {
      pagePath: 'pages/index/index',
      text: '首页',
      iconPath: './assets/tabbar/home.png',
      selectedIconPath: './assets/tabbar/home-active.png'
    }
    // ... 其他 TabBar 页面
  ]
}
```

**视觉规范**：
- 背景：纯白 `#FFFFFF`
- 未选中图标/文字：灰色 `#9CA3AF` (gray-400)
- 选中图标/文字：主色 `#2563EB` (blue-600)
- 图标尺寸：81x81px（推荐）
- 文字大小：10px
- 高度：50px（小程序默认）

**图标要求**：
- 格式：PNG（微信小程序不支持 SVG/base64）
- 生成命令：`npx taro-lucide-tabbar <icons> -c "#9CA3AF" -a "#2563EB" -o ./src/assets/tabbar -s 81`
- 路径：必须以 `./` 开头

**四端 TabBar 配置**：

| 端 | Tab 1 | Tab 2 | Tab 3 | Tab 4 |
|----|-------|-------|-------|-------|
| 学生端 | 首页 | 岗位 | AI工具 | 我的 |
| 企业端 | 首页 | 岗位管理 | AI助手 | 我的 |
| 学院端 | 首页 | 学生数据 | 招聘会 | 我的 |
| 招就处 | 首页 | 数据看板 | 招聘会 | 系统管理 |

---

### 10.2 顶部导航栏

**统一配置**（页面 .config.ts）：
```typescript
export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '页面标题',
      navigationBarBackgroundColor: '#2563EB',  // 主色背景
      navigationBarTextStyle: 'white'            // 白色文字
    })
  : {
      navigationBarTitleText: '页面标题',
      navigationBarBackgroundColor: '#2563EB',
      navigationBarTextStyle: 'white'
    }
```

**规范要点**：
- 主页面导航栏：蓝色背景 `#2563EB` + 白色文字
- 次级页面导航栏：可使用白色背景 `#FFFFFF` + 黑色文字
- 标题字号：18px（系统默认）
- 高度：44px（iOS）/ 48px（Android）
- 返回按钮：系统默认样式

**特殊场景**：
- 首页导航栏：蓝色背景，标题为"就业服务"
- 列表页导航栏：白色背景，黑色文字
- 详情页导航栏：白色背景，黑色文字

---

### 10.3 列表样式

**标准列表项**：
```tsx
// 使用 Card 组件作为列表项容器
<Card className="mb-3 shadow-sm">
  <CardContent className="p-4">
    <View className="flex flex-row items-center justify-between">
      <View className="flex flex-col gap-1">
        <Text className="text-base font-medium text-gray-900">标题</Text>
        <Text className="text-sm text-gray-500">辅助信息</Text>
      </View>
      <ChevronRight size={20} color="#9CA3AF" />
    </View>
  </CardContent>
</Card>
```

**列表容器**：
```tsx
<View className="px-4 pt-4">
  {/* 列表项循环 */}
  {list.map(item => <ListItem key={item.id} />)}
</View>
```

**规范要点**：
- 列表容器边距：`px-4 pt-4`
- 列表项间距：`mb-3` (12px)
- 列表项圆角：`rounded-xl` (12px)
- 列表项阴影：`shadow-sm`
- 列表项内边距：`p-4` (16px)
- 右侧箭头：`ChevronRight` 图标，颜色 `#9CA3AF`

**多行列表项**：
- 主标题：`text-base font-medium text-gray-900`
- 副标题：`text-sm text-gray-500`
- 状态标签：使用 `Badge` 组件
- 时间戳：`text-xs text-gray-400`

---

### 10.4 表单样式

**表单容器**：
```tsx
<View className="px-4 pt-4 flex flex-col gap-4">
  {/* 表单项 */}
</View>
```

**输入框**：
```tsx
// 使用 Input 组件
<View className="flex flex-col gap-2">
  <Label className="text-sm font-medium text-gray-700">标签</Label>
  <Input 
    className="bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 text-base"
    placeholder="请输入..."
    placeholderClass="text-gray-400"
  />
</View>
```

**文本域**：
```tsx
<View className="flex flex-col gap-2">
  <Label className="text-sm font-medium text-gray-700">描述</Label>
  <Textarea 
    className="bg-gray-50 border border-gray-200 rounded-xl p-4 text-base min-h-24"
    placeholder="请输入详细描述..."
    placeholderClass="text-gray-400"
    maxlength={500}
  />
  <Text className="text-xs text-gray-400 text-right">0/500</Text>
</View>
```

**选择器**：
```tsx
// 使用 Select 组件
<View className="flex flex-col gap-2">
  <Label className="text-sm font-medium text-gray-700">选项</Label>
  <Select>
    <SelectTrigger className="bg-gray-50 border-gray-200 rounded-lg">
      <SelectValue placeholder="请选择" />
    </SelectTrigger>
    <SelectContent>
      <SelectItem value="1">选项1</SelectItem>
      <SelectItem value="2">选项2</SelectItem>
    </SelectContent>
  </Select>
</View>
```

**表单规范**：
- 标签字号：`text-sm` (14px)
- 标签字重：`font-medium`
- 标签颜色：`text-gray-700`
- 输入框背景：`bg-gray-50`
- 输入框边框：`border border-gray-200`
- 输入框圆角：`rounded-lg` (8px)
- 输入框内边距：`px-4 py-3`
- 占位符颜色：`text-gray-400`

---

### 10.5 按钮状态

**按钮类型**（使用 Button 组件）：

| 状态 | Tailwind 类名 | 说明 |
|------|---------------|------|
| 主按钮 | `bg-blue-600 text-white` | 主要操作、提交 |
| 次按钮 | `bg-gray-100 text-gray-700` | 次要操作、取消 |
| 描边按钮 | `border border-blue-600 text-blue-600 bg-white` | 辅助操作 |
| 禁用状态 | `bg-gray-100 text-gray-400` | 不可点击 |
| 危险按钮 | `bg-red-500 text-white` | 删除、拒绝 |

**按钮尺寸**：

| 尺寸 | Tailwind 类名 | 场景 |
|------|---------------|------|
| 大号 | `px-6 py-3 text-base` | 页面底部主按钮 |
| 标准 | `px-4 py-2 text-sm` | 表单提交 |
| 小号 | `px-3 py-1 text-xs` | 操作按钮 |
| 全宽 | `w-full py-3` | 底部固定按钮 |

**按钮圆角**：`rounded-lg` (8px)

**示例**：
```tsx
// 主按钮
<Button className="bg-blue-600 text-white rounded-lg px-6 py-3">
  提交申请
</Button>

// 次按钮
<Button className="bg-gray-100 text-gray-700 rounded-lg px-4 py-2">
  取消
</Button>

// 禁用状态
<Button className="bg-gray-100 text-gray-400 rounded-lg px-4 py-2" disabled>
  不可用
</Button>
```

---

### 10.6 加载状态

**骨架屏**（使用 Skeleton 组件）：
```tsx
<View className="flex flex-col gap-4 p-4">
  {/* 列表骨架屏 */}
  <View className="flex flex-row gap-3">
    <Skeleton className="w-12 h-12 rounded-full" />
    <View className="flex flex-col gap-2 flex-1">
      <Skeleton className="h-4 w-3/4" />
      <Skeleton className="h-3 w-1/2" />
    </View>
  </View>
  
  {/* 卡片骨架屏 */}
  <Skeleton className="h-32 rounded-xl" />
</View>
```

**加载提示**：
```tsx
// 轻量加载
<View className="flex items-center justify-center py-8">
  <Text className="text-sm text-gray-400">加载中...</Text>
</View>

// 使用 Progress 组件
<View className="px-4 py-2">
  <Progress value={50} className="h-1" />
</View>
```

**规范要点**：
- 列表加载：使用骨架屏（Skeleton）
- 上传/提交：使用进度条（Progress）
- 下拉刷新：使用 `Taro.startPullDownRefresh()`
- 加载文案：`text-sm text-gray-400`

---

### 10.7 空状态

**标准空状态**：
```tsx
<View className="flex flex-col items-center justify-center py-16 px-8">
  {/* 图标 */}
  <View className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4">
    <Inbox size={32} color="#9CA3AF" />
  </View>
  
  {/* 主文案 */}
  <Text className="text-base font-medium text-gray-900 mb-2">
    暂无数据
  </Text>
  
  {/* 副文案 */}
  <Text className="text-sm text-gray-500 text-center mb-6">
    这里还没有任何内容
  </Text>
  
  {/* 操作按钮（可选） */}
  <Button className="bg-blue-600 text-white rounded-lg px-6 py-2">
    立即添加
  </Button>
</View>
```

**不同场景空状态**：

| 场景 | 图标 | 主文案 | 副文案 |
|------|------|--------|--------|
| 无岗位 | Briefcase | 暂无匹配岗位 | 调整筛选条件试试 |
| 无简历 | FileText | 还没有简历 | 创建简历开启求职之旅 |
| 无投递 | Send | 暂无投递记录 | 去发现心仪的岗位吧 |
| 无消息 | MessageCircle | 暂无消息 | 新消息会第一时间通知你 |
| 搜索无结果 | Search | 未找到相关内容 | 换个关键词试试 |
| 网络错误 | Wifi | 网络连接失败 | 请检查网络后重试 |

**规范要点**：
- 图标尺寸：64px（圆形背景）
- 图标颜色：`#9CA3AF` (gray-400)
- 主文案：`text-base font-medium text-gray-900`
- 副文案：`text-sm text-gray-500 text-center`
- 按钮：主按钮样式
- 上下边距：`py-16`

---

## 11. 设计清单（开发前必查）

开发每个页面前，先逐项确认：

- [ ] 配色是否使用 `blue-600` 主色 + `gray-*` 中性色
- [ ] 按钮/输入框/卡片是否优先用 `@/components/ui/*`
- [ ] 是否不存在手搓通用 UI（按钮、输入框、卡片等）
- [ ] 容器圆角是否统一（卡片 `rounded-xl`、按钮 `rounded-lg`）
- [ ] 页面边距是否统一 `px-4`
- [ ] 列表间距是否使用 `gap-*` 或 `mb-4`
- [ ] TabBar 是否已配置（如有）
- [ ] 图标是否使用 `lucide-react-taro` + `color/size` 属性
- [ ] 是否避免硬编码 `px` 值（使用 Tailwind 预设类名）
