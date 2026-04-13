# Trae CN Solo Coder - 就业服务小程序开发提示词

## 🎯 项目基本信息

**项目类型**：微信小程序原生开发（不是 Taro/React）
**项目目录**：/workspace/projects
**核心功能**：学生求职、企业招聘、招就处管理三端协同

---

## ⚠️ 微信小程序限制（必须遵守）

```
❌ 禁止使用：
- CSS 变量 (var(--xxx))
- CSS 动画关键帧 (animation)
- CSS 过渡 (transition)
- ::before / ::after 伪元素
- calc() 计算
- vh/vw 单位
- backdrop-filter
- filter 属性（模糊、阴影）

✅ 可用：
- flex 基础布局
- rpx 单位（推荐）、px
- border-radius
- box-shadow（简单）
- position: fixed/relative/absolute
```

---

## 📋 快速开发提示词

### 学生端 - 岗位列表页
```
请帮我开发微信小程序的学生端岗位列表页面。

要求：
1. 页面路径：pages/student/job-list/index
2. 页面结构：顶部搜索框 + 横向筛选标签 + 岗位卡片列表
3. 岗位卡片包含：岗位名、薪资、公司名、地区、收藏按钮
4. 使用 flex 布局，样式简洁
5. 调用 /api/student/jobs 接口获取数据
6. 实现下拉刷新和上拉加载
7. 点击卡片跳转到 /pages/student/job-detail/index?id=xxx
8. 收藏按钮调用 /api/student/jobs/:id/collect 接口

请先在 app.json 中注册页面，然后创建页面文件。
```

### 学生端 - 岗位详情页
```
请帮我开发微信小程序的学生端岗位详情页面。

要求：
1. 页面路径：pages/student/job-detail/index
2. 页面结构：
   - 顶部：岗位名 + 薪资（醒目显示）
   - 中部：基本信息（地区、学历、经验、人数）
   - 职位描述区域（可滚动，最大高度 300rpx）
   - 企业信息（logo + 名称，点击跳转企业详情）
   - 底部：收藏按钮 + 投递简历按钮
3. 从 url 获取 jobId：const jobId = options.id
4. 调用 /api/student/jobs/:id 获取详情
5. 投递按钮：先检查是否已投递，未投递调用 /api/student/apply
6. 已投递状态显示"已投递"灰色按钮
```

### 学生端 - 投递记录页
```
请帮我开发微信小程序的学生端投递记录页面。

要求：
1. 页面路径：pages/student/applications/index
2. Tab 切换：全部 / 待处理 / 面试中 / 已结束
3. 列表项：岗位名 + 公司名 + 投递时间 + 状态标签
4. 状态：待处理(灰) / 已查看(蓝) / 面试中(绿) / 已结束(橙)
5. 调用 /api/student/applications 获取数据
6. 空状态显示：暂无投递记录
```

### 企业端 - 简历管理页
```
请帮我开发微信小程序的企业端简历管理页面。

要求：
1. 页面路径：pages/enterprise/resume-list/index
2. Tab 切换：全部 / 待处理 / 已查看 / 已录用 / 已不合适
3. 列表项：姓名 + 学校 + 学历 + 投递岗位 + 投递时间
4. 点击跳转到简历详情页
5. 长按或滑动：显示快捷操作（不合适 / 邀面试）
6. 调用 /api/enterprise/resumes 获取数据
```

### 企业端 - 面试安排页
```
请帮我开发微信小程序的企业端面试安排页面。

要求：
1. 页面路径：pages/enterprise/interview-arrange/index
2. 两个区域：
   - 待安排：从待处理简历中选择学生发起面试
   - 已安排：已发出的面试邀请列表
3. 点击"新增面试"弹出表单：
   - 选择学生（picker）
   - 面试时间（datetime-picker）
   - 面试地点（input）
   - 面试说明（textarea）
4. 调用 /api/enterprise/interviews 接口
```

### 招就处 - 企业审核页
```
请帮我开发微信小程序的招就处企业审核页面。

要求：
1. 页面路径：pages/admin/enterprise-audit/index
2. Tab 切换：待审核 / 已通过 / 已拒绝
3. 列表项：企业名 + 行业 + 申请时间 + 状态
4. 点击查看详情：
   - 企业基本信息（名称、规模、联系人）
   - 营业执照图片（可预览大图）
   - 审核意见输入框
   - 通过 / 拒绝按钮
5. 调用 /api/admin/enterprises 和 /api/admin/enterprises/:id/audit
```

### 招就处 - 展位分配页
```
请帮我开发微信小程序的招就处展位分配页面。

要求：
1. 页面路径：pages/admin/booth-assign/index
2. 页面结构：
   - 顶部：招聘会名称 + 时间
   - 展位网格：简单网格展示展位（用 view + 边框线）
   - 未分配企业列表
3. 点击展位 + 选择企业 = 分配完成
4. 调用 /api/admin/jobfairs/:id/booths 接口
5. 支持批量分配
```

---

## 🧩 通用组件开发提示词

### 岗位卡片组件
```
请帮我开发一个通用的岗位卡片组件。

要求：
1. 组件路径：components/job-card/index
2. 接收属性：jobId, title, salary, companyName, location, education, publishTime, isCollected
3. 内部处理点击事件：triggerEvent('tap', { jobId })
4. 内部处理收藏：triggerEvent('collect', { jobId })
5. 样式：白色背景，圆角 16rpx，内边距 24rpx，底部灰色分隔线
6. 不使用复杂的 CSS 效果
```

### 空状态组件
```
请帮我开发一个通用的空状态组件。

要求：
1. 组件路径：components/empty-state/index
2. 接收属性：icon(图片链接), title(标题), desc(描述), actionText(按钮文字)
3. 点击按钮触发：triggerEvent('action')
4. 样式：居中显示，图片在 上，文字在下，按钮在底部
```

### 状态标签组件
```
请帮我开发一个通用的状态标签组件。

要求：
1. 组件路径：components/status-tag/index
2. 接收属性：status(状态值), text(显示文字)
3. 根据 status 显示不同颜色：
   - pending: 灰色
   - processing: 蓝色
   - success: 绿色
   - danger: 红色
   - warning: 橙色
4. 样式：padding 8rpx 16rpx，圆角 8rpx，字体 24rpx
```

---

## 🔧 工具函数开发提示词

### 请求封装
```
请帮我封装微信小程序的请求工具函数。

要求：
1. 文件路径：utils/request.js
2. 支持 GET/POST/PUT/DELETE 方法
3. 自动携带登录态 token
4. 统一处理错误：
   - 401 跳转登录页
   - 500 显示服务器错误
5. 返回 Promise 方便 async/await 使用
```

### 格式化工具
```
请帮我封装格式化工具函数。

要求：
1. 文件路径：utils/format.js
2. 导出函数：
   - formatTime(timestamp): "2024-01-15 14:30"
   - formatDate(timestamp): "2024年1月15日"
   - formatSalary(min, max): "8K-15K"
   - formatNumber(num): "1.2万"
```

---

## 📁 项目初始化提示词

```
请帮我初始化微信小程序项目。

步骤：
1. 在 /workspace/projects 目录下创建小程序项目
2. 目录结构：
   - pages/student/ (学生端)
   - pages/enterprise/ (企业端)
   - pages/admin/ (招就处)
   - components/ (通用组件)
   - utils/ (工具函数)
3. app.json 配置：
   - pages 数组注册所有页面
   - tabBar 配置三个端的入口
   - window 配置导航栏样式
4. 创建 request.js 封装请求
5. 创建 auth.js 处理登录逻辑
```

---

## ✅ 开发检查清单

完成每个页面后检查：
```
□ app.json 中已注册页面路径
□ 页面有 onLoad 获取 url 参数
□ API 请求有 loading 提示
□ 错误有 toast 提示
□ 空状态有友好展示
□ 点击区域足够大（至少 88rpx）
□ 列表项有点击态（opacity 变化）
□ 不使用复杂 CSS 效果
□ 控制台无报错
```
