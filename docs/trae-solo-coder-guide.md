# 就业服务微信小程序 - Trae CN Solo Coder 开发指南

## 项目概述

**项目名称**：高校就业服务小程序
**核心功能**：学生求职、企业招聘、招就处管理三端协同的就业服务平台
**技术栈**：微信小程序原生开发（MINA框架）

---

## 一、核心业务角色

| 角色 | 入口 | 核心功能 |
|------|------|----------|
| 学生端 | 微信授权登录 | 岗位浏览、简历投递、招聘会预约、就业协议、AI助手 |
| 企业端 | 企业认证登录 | 发布岗位、简历管理、面试安排、招聘会报名 |
| 招就处端 | 管理员账号 | 企业审核、岗位审批、招聘会管理、就业统计 |

---

## 二、微信小程序原生限制（必须遵守）

### 2.1 样式限制
```
❌ 不支持：display: flex 的一些复杂场景
❌ 不支持：CSS Grid 布局
❌ 不支持：position: sticky
❌ 不支持：CSS 变量 (var(--xxx))
❌ 不支持：filter 属性（模糊、阴影等）
❌ 不支持：backdrop-filter
❌ 不支持：CSS 动画关键帧 (animation)
❌ 不支持：transform: rotate() 复杂旋转
❌ 不支持：transition 过渡动画
❌ 不支持：::before / ::after 伪元素
❌ 不支持：calc() 计算
❌ 不支持：vh/vw 单位
❌ 不支持：rpx 以外的响应式单位

✅ 支持：rpx（推荐）、px
✅ 支持：flex 基础布局
✅ 支持：position: fixed/relative/absolute
✅ 支持：简单 box-shadow（仅 iOS 有效）
✅ 支持：border-radius
✅ 支持：部分 border-style（如 solid、dashed）
```

### 2.2 组件限制
```
❌ 不支持：原生的 Modal 弹窗（需自定义）
❌ 不支持：原生的 TabBar 图标动画
❌ 不支持：原生的 Calendar 日历组件
❌ 不支持：原生的 Video 复杂交互

✅ 支持：button、input、textarea、scroll-view
✅ 支持：picker、swiper、image、text
✅ 支持：自定义组件 Component
✅ 支持：wx.showToast / wx.showModal 等 API
```

### 2.3 交互限制
```
❌ 不支持：页面栈超过 10 层
❌ 不支持：页面间实时通信
❌ 不支持：长按识别二维码/小程序码（需用 canvas）
❌ 不支持：webview 内页面调用微信支付

✅ 支持：navigator 页面跳转（max 10 层）
✅ 支持：eventChannel 页面通信
✅ 支持：wx.request 请求
✅ 支持：wx.requestPayment 支付
```

### 2.4 UI 设计原则
```
✅ 简洁务实：避免花哨动效，注重信息层级
✅ 卡片布局：用 View 包裹内容块，用边框线区分
✅ 按钮突出：重要操作用主色背景 + 白字
✅ 列表规范：左图右文/上图下文，避免瀑布流
✅ 表单清晰：标签 + 输入框 + 错误提示，三段式
✅ 状态反馈：loading 用文字，success/error 用图标
```

---

## 三、项目目录结构

```
├── pages/                      # 页面目录
│   ├── index/                  # 首页（学生/企业/招就处）
│   ├── login/                  # 登录页
│   ├── role/                   # 角色选择页
│   │
│   ├── student/                # 学生端页面
│   │   ├── job-list/          # 岗位列表
│   │   ├── job-detail/        # 岗位详情
│   │   ├── resume-list/        # 简历列表
│   │   ├── resume-edit/       # 简历编辑
│   │   ├── applications/      # 投递记录
│   │   ├── interview/          # 面试通知
│   │   ├── jobfair-list/      # 招聘会列表
│   │   ├── jobfair-detail/    # 招聘会详情
│   │   ├── agreement/          # 就业协议
│   │   ├── messages/          # 消息中心
│   │   ├── profile/           # 个人中心
│   │   └── ai-assistant/      # AI助手
│   │
│   ├── enterprise/             # 企业端页面
│   │   ├── job-list/          # 岗位列表
│   │   ├── job-create/        # 发布岗位
│   │   ├── resume-list/       # 收到的简历
│   │   ├── interview-arrange/ # 面试安排
│   │   ├── jobfair-list/     # 招聘会列表
│   │   ├── jobfair-signup/    # 报名参会
│   │   ├── agreements/        # 协议管理
│   │   ├── certification/     # 企业认证
│   │   ├── messages/          # 消息中心
│   │   └── profile/           # 企业中心
│   │
│   └── admin/                  # 招就处端页面
│       ├── dashboard/          # 管理后台首页
│       ├── enterprise-audit/   # 企业审核
│       ├── job-audit/          # 岗位审核
│       ├── jobfair-manage/     # 招聘会管理
│       ├── booth-assign/       # 展位分配
│       ├── material-audit/     # 材料审核
│       ├── statistics/         # 就业统计
│       └── messages/           # 消息推送
│
├── components/                 # 组件目录
│   ├── job-card/              # 岗位卡片
│   ├── resume-card/           # 简历卡片
│   ├── jobfair-card/          # 招聘会卡片
│   ├── agreement-card/        # 协议卡片
│   ├── empty-state/           # 空状态
│   ├── loading/               # 加载状态
│   └── tabbar/                # 底部导航
│
├── utils/                      # 工具函数
│   ├── request.js             # 请求封装
│   ├── auth.js                # 认证相关
│   ├── format.js              # 格式化工具
│   └── constants.js           # 常量定义
│
└── app.js / app.json / app.wxss / app.wxml
```

---

## 四、三端核心页面开发提示

### 4.1 学生端核心页面

#### 4.1.1 岗位列表页 (student/job-list)
```
页面入口：首页"岗位浏览"按钮
页面结构：
├── 顶部搜索栏（搜索框 + 筛选按钮）
├── 筛选条件栏（横向滚动：地区、行业、薪资）
├── 岗位列表（job-card 组件）
│   └── 卡片内容：岗位名 | 公司名 | 薪资 | 发布时间 | 收藏按钮
└── 底部加载更多

交互：
- 下拉刷新：重新请求数据
- 上拉加载：分页加载更多
- 点击卡片：跳转岗位详情
- 点击收藏：调用收藏接口
```

#### 4.1.2 岗位详情页 (student/job-detail)
```
页面结构：
├── 头部信息区（岗位名、薪资、企业logo+名称）
├── 基本信息区（地区、学历要求、工作经验、招聘人数）
├── 职位描述区（滚动区域，最大高度 300rpx）
├── 企业信息区（点击跳转企业详情）
├── 底部操作栏（收藏按钮 + 投递简历按钮）

交互：
- 点击"投递简历"：检查是否已投递，未投递则弹出简历选择
- 已投递显示"已投递"状态
- 点击企业名称：跳转企业详情页
```

#### 4.1.3 投递记录页 (student/applications)
```
页面结构：
├── Tab 切换（全部/待处理/面试中/已结束）
├── 投递列表
│   └── 每项：岗位名 | 公司名 | 投递时间 | 当前状态
└── 空状态（无投递记录时显示）

状态说明：
- 待处理：企业未查看
- 已查看：企业查看了简历
- 面试中：收到面试邀请
- 已结束：流程结束（录用/不合适）
```

#### 4.1.4 招聘会列表页 (student/jobfair-list)
```
页面结构：
├── 顶部Banner轮播（即将开始的招聘会）
├── 筛选栏（类型：综合/专场/线上）
├── 招聘会卡片列表
│   └── 每项：封面图 | 名称 | 时间 | 地点 | 状态标签
└── 底部加载更多

交互：
- 点击卡片：跳转招聘会详情
- 点击"立即预约"：调用预约接口
```

#### 4.1.5 招聘会详情页 (student/jobfair-detail)
```
页面结构：
├── 封面图区域（高度 400rpx）
├── 基础信息（名称、时间、地点、主办方）
├── 参会企业列表（横向滚动，最多显示 20 家）
├── 展位预约区（显示已预约展位号）
├── 招聘会须知（注意事项列表）
└── 底部操作栏（预约展位/查看展位/取消预约）

交互：
- 未预约：显示"立即预约"按钮
- 已预约：显示展位号 + "取消预约"按钮
```

#### 4.1.6 就业协议页 (student/agreement)
```
页面结构：
├── 协议列表（当前协议 + 历史协议）
│   └── 每项：企业名称 | 岗位 | 状态 | 签署时间
├── 协议详情（点击查看）
└── 创建协议入口

协议状态：
- 草稿：学生填写中
- 待企业确认：等待企业HR确认
- 待学院审核：等待辅导员审核
- 待招就处审核：等待招就处终审
- 已生效：协议签署完成
- 已取消：协议已取消
```

---

### 4.2 企业端核心页面

#### 4.2.1 岗位管理页 (enterprise/job-list)
```
页面结构：
├── Tab 切换（全部/待发布/审核中/已上线）
├── 岗位列表
│   └── 每项：岗位名 | 薪资 | 状态 | 浏览数 | 投递数 | 操作按钮
└── 底部"发布新岗位"按钮

操作按钮：
- 待发布/草稿：编辑、删除
- 审核中：查看
- 已上线：下架、编辑
```

#### 4.2.2 发布岗位页 (enterprise/job-create)
```
页面结构：
├── 表单区域
│   ├── 岗位名称（输入框，必填）
│   ├── 岗位分类（picker选择）
│   ├── 工作地区（picker选择）
│   ├── 详细地址（输入框）
│   ├── 薪资范围（双picker：最低-最高）
│   ├── 学历要求（picker：不限/大专/本科/硕士/博士）
│   ├── 工作经验（picker：不限/应届生/1-3年/3-5年/5年以上）
│   ├── 招聘人数（数字输入）
│   ├── 职位描述（textarea，最大500字）
│   └── 任职要求（textarea，最大500字）
└── 底部提交按钮

验证：
- 所有必填项不能为空
- 薪资范围最低不能高于最高
- 点击提交调用发布接口
```

#### 4.2.3 简历管理页 (enterprise/resume-list)
```
页面结构：
├── Tab 切换（全部/待处理/已查看/已录用/已不合适）
├── 简历列表
│   └── 每项：姓名 | 学校 | 学历 | 投递岗位 | 投递时间 | 状态
└── 筛选功能（按岗位/时间筛选）

操作：
- 点击简历：查看简历详情
- 长按/滑动：快捷操作（不合适/邀面试）
```

#### 4.2.4 面试安排页 (enterprise/interview-arrange)
```
页面结构：
├── 待安排列表（收到简历未处理的）
├── 已安排列表（已发出面试邀请的）
│   └── 每项：学生姓名 | 岗位 | 面试时间 | 地点/方式 | 状态
└── 新增面试按钮

新增面试弹窗：
- 选择学生（从待安排列表选择）
- 面试时间（datetime-picker）
- 面试地点/方式（输入框/选项）
- 面试说明（textarea）
- 确认发送
```

#### 4.2.5 招聘会报名页 (enterprise/jobfair-signup)
```
页面入口：招聘会详情页"报名参会"按钮
页面结构：
├── 招聘会信息预览
├── 报名表单
│   ├── 参会联系人（输入框）
│   ├── 联系电话（输入框）
│   ├── 参会人数（数字输入）
│   ├── 展位需求（数字输入）
│   └── 备注说明（textarea）
└── 提交报名按钮

状态：
- 报名待审核：等待招就处审批
- 报名通过：显示展位号
- 报名拒绝：显示拒绝原因
```

#### 4.2.6 企业认证页 (enterprise/certification)
```
页面结构：
├── 认证状态展示
│   ├── 未认证：提示去认证
│   ├── 审核中：等待审核提示
│   ├── 已认证：认证信息展示
│   └── 认证失败：失败原因 + 重新认证
├── 认证表单（未认证/失败时显示）
│   ├── 企业名称（输入框）
│   ├── 统一社会信用代码（输入框）
│   ├── 营业执照（上传图片）
│   ├── 联系人姓名（输入框）
│   ├── 联系人电话（输入框）
│   └── 企业简介（textarea）
└── 提交认证按钮
```

---

### 4.3 招就处端核心页面

#### 4.3.1 管理后台首页 (admin/dashboard)
```
页面结构：
├── 统计数据卡片（4列网格）
│   ├── 入驻企业数
│   ├── 注册学生数
│   ├── 在招岗位数
│   └── 招聘会场次
├── 待办事项列表
│   ├── 企业认证待审核
│   ├── 岗位发布待审核
│   ├── 招聘会申请待审核
│   └── 就业协议待审核
├── 快捷入口
│   ├── 企业管理
│   ├── 学生管理
│   ├── 招聘会管理
│   └── 数据统计
└── 最新动态（最近的操作记录）
```

#### 4.3.2 企业审核页 (admin/enterprise-audit)
```
页面结构：
├── Tab 切换（待审核/已通过/已拒绝）
├── 企业列表
│   └── 每项：企业名 | 行业 | 认证状态 | 申请时间 | 操作
├── 审核详情弹窗
│   ├── 企业基本信息
│   ├── 资质证照展示
│   ├── 审核意见输入
│   └── 通过/拒绝按钮
└── 批量操作（多选 + 批量审核）
```

#### 4.3.3 岗位审核页 (admin/job-audit)
```
页面结构：
├── Tab 切换（待审核/已通过/已拒绝）
├── 岗位列表
│   └── 每项：岗位名 | 企业名 | 薪资 | 状态 | 操作
├── 审核详情
│   ├── 岗位信息展示
│   ├── 企业信息展示
│   ├── 审核意见输入
│   └── 通过/拒绝按钮
└── 审核原因模板（预设拒绝原因快速选择）
```

#### 4.3.4 招聘会管理页 (admin/jobfair-manage)
```
页面结构：
├── Tab 切换（全部/筹备中/报名中/进行中/已结束）
├── 招聘会列表
│   └── 每项：名称 | 时间 | 地点 | 参会企业数 | 状态
├── 创建招聘会按钮
├── 招聘会详情页（点击进入）
│   ├── 基本信息编辑
│   ├── 参会企业管理（审核通过/拒绝报名）
│   ├── 展位分配（分配展位号给企业）
│   └── 现场管理（签到统计）
```

#### 4.3.5 展位分配页 (admin/booth-assign)
```
页面入口：招聘会详情页"展位管理"按钮
页面结构：
├── 招聘会信息（名称、时间）
├── 展位布局图（简易网格展示）
│   └── 每个展位：展位号 + 企业名称 + 状态
├── 未分配企业列表
├── 分配操作
│   ├── 选择企业（从列表选择）
│   ├── 选择展位号（点击展位图选择）
│   └── 确认分配
└── 批量导入（Excel 批量分配）
```

#### 4.3.6 材料审核页 (admin/material-audit)
```
页面结构：
├── Tab 切换（待审核/已通过/已拒绝）
├── 学生材料列表
│   └── 每项：学生姓名 | 材料类型 | 提交时间 | 状态
├── 材料预览（图片/PDF查看）
├── 审核操作
│   ├── 通过按钮
│   ├── 拒绝按钮 + 原因
│   └── 需补充说明 + 退回学生
└── 批量操作
```

#### 4.3.7 就业统计页 (admin/statistics)
```
页面结构：
├── 时间筛选（本届/历届）
├── 总体统计卡片
│   ├── 毕业生总数
│   ├── 已签约人数
│   ├── 签约率（百分比）
│   └── 待就业人数
├── 统计图表（使用 canvas 绘制）
│   ├── 签约率趋势图（折线图）
│   ├── 就业去向分布（饼图）
│   └── 各学院签约率对比（柱状图）
├── 学院明细表格
│   └── 学院名 | 人数 | 签约数 | 签约率
└── 数据导出（导出Excel）
```

---

## 五、三端交互数据流

### 5.1 简历投递流程
```
学生端                          企业端
   │                               │
   ├──投递简历─────────────────────►│
   │  {jobId, resumeId}            │
   │                               ├──收到简历通知
   │                               ├──查看简历
   │◄─────简历状态更新──────────────┤
   │     {status: viewed}          │
   │                               ├──发起面试邀请
   │◄─────面试通知─────────────────┤
   │     {interviewTime, location} │
   ├──确认/拒绝面试                │
   └──►────────────────────────────┤
```

### 5.2 招聘会报名流程
```
招就处端                        企业端                        学生端
    │                              │                             │
    ├──创建招聘会──────────────────┤                             │
    │  {title, time, location}     │                             │
    │                              │◄───收到通知─────────────────┤
    │                              │                             │
    │                              ├──报名参会──────────────────►│
    │                              │  {boothCount, contact}      │
    │◄───报名待审核────────────────┤                             │
    │                              │                             │
    ├──审批报名                    │                             │
    │  {approved: true, boothNo}   │                             │
    │─────────────────────────────►│                             │
    │                              │                             │
    │                              │                    ◄──────┤
    │                              │                    预约展位│
    │◄────────────────────────────────────预约待审核────────────┤
    │                              │                             │
    ├──分配展位号                  │                             │
    │  {boothNo}                   │                             │
    │─────────────────────────────►│ 展位分配通知                │
    │                              │────────────────────────────►│
    │                              │                             │
    │◄─────现场签到同步─────────────┤◄─────现场签到同步──────────┤
    │                              │                             │
    ├──结束后汇总数据              │                    ◄──────┤
    │                              │                    评价反馈│
```

### 5.3 就业协议签约流程
```
学生端                          企业端                       辅导员                       招就处
   │                              │                             │                          │
   ├──发起签约请求────────────────┤                             │                          │
   │  {jobId, salary, terms}      │                             │                          │
   │                              │                             │                          │
   │                              ├──确认签约────────────────────┤                          │
   │                              │  {agreed: true}             │                          │
   │◄─────签约已确认──────────────┤                             │                          │
   │                              │                             │                          │
   │                              │                      ◄──────┤
   │                              │                      学院审核│
   │◄────────────────────────────────待学院审核────────────────┤                          │
   │                              │                             │                          │
   │                              │                      ◄──────┤
   │                              │                      审核通过│
   │◄────────────────────────────────待招就处审核─────────────────────────────────────────►│
   │                              │                             │                          │
   │                              │                             │                          ◄──终审通过
   │◄═══════════════════════════════════════════协议生效══════════════════════════════════►│
```

---

## 六、通用组件开发清单

### 6.1 必须开发的组件

| 组件名 | 文件位置 | 用途 |
|--------|----------|------|
| JobCard | components/job-card | 岗位列表项 |
| ResumeCard | components/resume-card | 简历列表项 |
| JobfairCard | components/jobfair-card | 招聘会列表项 |
| AgreementCard | components/agreement-card | 协议列表项 |
| EmptyState | components/empty-state | 空状态占位 |
| Loading | components/loading | 加载状态 |
| StatusTag | components/status-tag | 状态标签 |
| Avatar | components/avatar | 头像组件 |
| TabBar | components/tabbar | 底部导航（三个版本） |

### 6.2 组件模板

#### JobCard 岗位卡片
```wxml
<view class="job-card" bindtap="onTap">
  <view class="header">
    <text class="title">{{title}}</text>
    <text class="salary">{{salary}}</text>
  </view>
  <view class="company">{{companyName}}</view>
  <view class="tags">
    <text class="tag">{{location}}</text>
    <text class="tag">{{education}}</text>
    <text class="tag">{{experience}}</text>
  </view>
  <view class="footer">
    <text class="time">{{publishTime}}</text>
    <image class="collect-icon" src="{{isCollected ? '/images/collected.png' : '/images/collect.png'}}" bindtap="onCollect" />
  </view>
</view>
```

#### EmptyState 空状态
```wxml
<view class="empty-state">
  <image class="icon" src="{{icon || '/images/empty.png'}}" />
  <text class="title">{{title || '暂无数据'}}</text>
  <text class="desc">{{desc || ''}}</text>
  <button wx:if="{{actionText}}" type="primary" bindtap="onAction">{{actionText}}</button>
</view>
```

---

## 七、API 接口清单（参考后端）

### 7.1 学生端接口
```
GET    /api/student/jobs              # 岗位列表
GET    /api/student/jobs/:id          # 岗位详情
POST   /api/student/jobs/:id/collect   # 收藏岗位
DELETE /api/student/jobs/:id/collect  # 取消收藏
GET    /api/student/collects           # 收藏列表

GET    /api/student/resumes           # 简历列表
POST   /api/student/resumes           # 创建简历
PUT    /api/student/resumes/:id       # 更新简历
GET    /api/student/resumes/:id       # 简历详情

POST   /api/student/apply             # 投递简历
GET    /api/student/applications      # 投递记录

GET    /api/student/interviews        # 面试通知
POST   /api/student/interviews/:id/confirm   # 确认面试
POST   /api/student/interviews/:id/reject    # 拒绝面试

GET    /api/student/jobfairs          # 招聘会列表
GET    /api/student/jobfairs/:id      # 招聘会详情
POST   /api/student/jobfairs/:id/reserve   # 预约展位
DELETE /api/student/jobfairs/:id/reserve   # 取消预约

GET    /api/student/agreements        # 协议列表
POST   /api/student/agreements        # 发起签约
GET    /api/student/agreements/:id   # 协议详情

GET    /api/student/messages          # 消息列表
GET    /api/student/messages/:id     # 消息详情
POST   /api/student/messages/:id/read # 标记已读
```

### 7.2 企业端接口
```
GET    /api/enterprise/jobs           # 岗位列表
POST   /api/enterprise/jobs          # 发布岗位
PUT    /api/enterprise/jobs/:id      # 编辑岗位
DELETE /api/enterprise/jobs/:id      # 删除岗位
POST   /api/enterprise/jobs/:id/offline # 下架岗位

GET    /api/enterprise/resumes        # 收到的简历
GET    /api/enterprise/resumes/:id   # 简历详情
POST   /api/enterprise/resumes/:id/pass    # 标记录用
POST   /api/enterprise/resumes/:id/reject  # 标记不合适

POST   /api/enterprise/interviews    # 安排面试
GET    /api/enterprise/interviews    # 面试列表
DELETE /api/enterprise/interviews/:id # 取消面试

GET    /api/enterprise/jobfairs      # 招聘会列表
POST   /api/enterprise/jobfairs/:id/register  # 报名参会
DELETE /api/enterprise/jobfairs/:id/register  # 取消报名

GET    /api/enterprise/agreements    # 协议列表
POST   /api/enterprise/agreements/:id/confirm  # 确认签约

GET    /api/enterprise/profile       # 企业信息
PUT    /api/enterprise/profile       # 更新信息
POST   /api/enterprise/certification # 提交认证
```

### 7.3 招就处端接口
```
GET    /api/admin/dashboard           # 统计数据
GET    /api/admin/enterprises         # 企业列表
POST   /api/admin/enterprises/:id/audit   # 审核企业
GET    /api/admin/enterprises/:id     # 企业详情

GET    /api/admin/jobs               # 岗位列表
POST   /api/admin/jobs/:id/audit     # 审核岗位

GET    /api/admin/jobfairs           # 招聘会列表
POST   /api/admin/jobfairs           # 创建招聘会
PUT    /api/admin/jobfairs/:id       # 编辑招聘会
POST   /api/admin/jobfairs/:id/publish   # 发布招聘会
GET    /api/admin/jobfairs/:id/registrations  # 报名列表
POST   /api/admin/jobfairs/:id/registrations/:regId/audit  # 审核报名
POST   /api/admin/jobfairs/:id/booths # 分配展位

GET    /api/admin/materials          # 材料列表
POST   /api/admin/materials/:id/audit   # 审核材料

GET    /api/admin/statistics         # 统计数据
GET    /api/admin/statistics/export # 导出数据

GET    /api/admin/agreements         # 协议列表
POST   /api/admin/agreements/:id/audit  # 审核协议
```

---

## 八、开发注意事项

### 8.1 页面栈控制
```
- 页面栈最多 10 层，注意避免无限跳转
- tabBar 页面用 wx.switchTab，其他用 wx.navigateTo
- 返回用 wx.navigateBack，或自行维护页面栈
```

### 8.2 数据请求规范
```javascript
// request.js 封装
const request = (options) => {
  return new Promise((resolve, reject) => {
    wx.request({
      url: `${BASE_URL}${options.url}`,
      method: options.method || 'GET',
      data: options.data,
      header: {
        'Content-Type': 'application/json',
        'Authorization': wx.getStorageSync('token')
      },
      success: (res) => {
        if (res.statusCode === 200) {
          resolve(res.data);
        } else {
          reject(res);
        }
      },
      fail: reject
    });
  });
};
```

### 8.3 状态管理
```
- 使用 wx.getStorageSync 存储登录态
- 页面间传参用 url query 或 Storage
- 避免全局变量污染
```

### 8.4 样式规范
```css
/* app.wxss 基础样式 */
page {
  background-color: #f5f5f5;
  font-size: 28rpx;
  color: #333;
}

/* 卡片通用样式 */
.card {
  background: #fff;
  border-radius: 16rpx;
  padding: 24rpx;
  margin: 24rpx;
}

/* 按钮通用样式 */
.btn-primary {
  background: linear-gradient(135deg, #1890ff, #70b3ff);
  color: #fff;
  border-radius: 44rpx;
  height: 88rpx;
  line-height: 88rpx;
}

/* 文字省略 */
.text-ellipsis {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
```

### 8.5 用户体验要点
```
- 按钮点击区域至少 88rpx 高
- 输入框要有 placeholder 和 focus 态
- 列表项点击要有按压态（opacity: 0.7）
- loading 状态要显示文字提示
- 错误提示用 wx.showToast
- 网络错误要引导用户重试
```

---

## 九、Trae CN Solo Coder 提示词模板

### 9.1 启动开发提示词
```
请帮我开发高校就业服务微信小程序的学生端功能。

项目为微信小程序原生开发（MINA框架），不支持的CSS样式不要使用。

需要实现的功能：
1. 岗位浏览和搜索
2. 简历管理和投递
3. 招聘会预约
4. 就业协议签约
5. 消息通知查看

请参考 docs/coding-guide.md 中的组件模板和 API 接口进行开发。

开发完成后请确保：
1. 所有页面路径已在 app.json 中注册
2. 组件已正确引入和使用
3. API 请求已封装并正确调用
4. 样式简洁务实，符合小程序规范
```

### 9.2 单页面开发提示词
```
请帮我开发 [页面名称] 页面。

页面路径：pages/[path]/index
页面功能：[功能描述]

UI 结构：
[简要描述页面布局]

交互逻辑：
1. [交互1]
2. [交互2]

API 调用：
- [API1]: [接口描述]
- [API2]: [接口描述]

注意事项：
- 样式简洁，不使用复杂 CSS
- 注意页面栈层级
- 考虑加载和空状态
```

---

## 十、已完成的模块清单

### 10.1 学生端（待开发）
- [ ] job-list 岗位列表
- [ ] job-detail 岗位详情
- [ ] resume-list 简历列表
- [ ] resume-edit 简历编辑
- [ ] applications 投递记录
- [ ] interview 面试通知
- [ ] jobfair-list 招聘会列表
- [ ] jobfair-detail 招聘会详情
- [ ] agreement 就业协议
- [ ] messages 消息中心
- [ ] profile 个人中心

### 10.2 企业端（待开发）
- [ ] job-list 岗位列表
- [ ] job-create 发布岗位
- [ ] resume-list 收到的简历
- [ ] interview-arrange 面试安排
- [ ] jobfair-signup 报名参会
- [ ] certification 企业认证
- [ ] messages 消息中心
- [ ] profile 企业中心

### 10.3 招就处端（待开发）
- [ ] dashboard 管理后台首页
- [ ] enterprise-audit 企业审核
- [ ] job-audit 岗位审核
- [ ] jobfair-manage 招聘会管理
- [ ] booth-assign 展位分配
- [ ] material-audit 材料审核
- [ ] statistics 就业统计
- [ ] messages 消息推送
