# 高校招聘会小程序 - 前端开发清单

> 更新时间：2026-04-01
> 开发策略：先完成前端页面，后端API后续对接

---

## 一、P0 必须实现（核心痛点）

### 1.1 学生端（4个页面）

| 状态 | 序号 | 页面名称 | 文件路径 | 功能描述 | 复杂度 |
|------|------|----------|----------|----------|--------|
| ⬜ | 1 | 招聘会签到页 | `src/packageStudent/pages/jobfair-checkin/index.tsx` | 学生入场签到，生成入场券二维码，签到记录 | ⭐⭐ |
| ⬜ | 2 | 展位图查看 | `src/packageStudent/pages/jobfair-map/index.tsx` | 查看招聘会展位布局，定位企业展位位置 | ⭐⭐⭐ |
| ⬜ | 3 | 预约企业页 | `src/packageStudent/pages/jobfair-reservations/index.tsx` | 预约感兴趣的企业，管理预约记录，取消预约 | ⭐⭐ |
| ⬜ | 4 | 现场排队页 | `src/packageStudent/pages/jobfair-queue/index.tsx` | 查看企业排队情况，取号排队，查看排队进度 | ⭐⭐ |

### 1.2 企业端（4个页面）

| 状态 | 序号 | 页面名称 | 文件路径 | 功能描述 | 复杂度 |
|------|------|----------|----------|----------|--------|
| ⬜ | 1 | 企业签到页 | `src/packageEnterprise/pages/jobfair-checkin/index.tsx` | 企业到场签到，展示签到二维码，签到状态 | ⭐⭐ |
| ⬜ | 2 | 展位信息页 | `src/packageEnterprise/pages/booth-info/index.tsx` | 查看分配的展位信息、展位图位置 | ⭐⭐ |
| ⬜ | 3 | 现场问题反馈 | `src/packageEnterprise/pages/onsite-feedback/index.tsx` | 提交现场问题（水、电、打印、找不到展位等） | ⭐⭐ |
| ⬜ | 4 | 岗位手册查看 | `src/packageEnterprise/pages/job-handbook/index.tsx` | 查看本场招聘会所有岗位信息 | ⭐⭐ |

### 1.3 招就处（8个页面）

| 状态 | 序号 | 页面名称 | 文件路径 | 功能描述 | 复杂度 |
|------|------|----------|----------|----------|--------|
| ⬜ | 1 | 展位分配工作台 | `src/packageAdmin/pages/booth-assign/index.tsx` | 拖拽分配展位，自动分配，展位图绘制，状态管理 | ⭐⭐⭐⭐ |
| ⬜ | 2 | 企业报名审核 | `src/packageAdmin/pages/registration-audit/index.tsx` | 审核企业报名信息、资质文件预览、通过/驳回 | ⭐⭐⭐ |
| ⬜ | 3 | 岗位审核列表 | `src/packageAdmin/pages/job-audit/index.tsx` | 审核企业发布的岗位信息，防止违规/虚假岗位 | ⭐⭐ |
| ⬜ | 4 | 通知发布页 | `src/packageAdmin/pages/notice-publish/index.tsx` | 发布招聘会通知，精准推送（按专业/学历/届别） | ⭐⭐ |
| ⬜ | 5 | 现场管理看板 | `src/packageAdmin/pages/onsite-dashboard/index.tsx` | 实时签到统计、问题处理、数据看板、快捷操作 | ⭐⭐⭐ |
| ⬜ | 6 | 招聘会工作台 | `src/packageAdmin/pages/jobfair-workspace/index.tsx` | 单场招聘会全流程管理入口，汇总各环节状态 | ⭐⭐⭐ |
| ⬜ | 7 | 就业数据统计 | `src/packageAdmin/pages/employment-stats/index.tsx` | 全校就业率、去向统计、各学院对比 | ⭐⭐⭐ |
| ⬜ | 8 | 数据导出中心 | `src/packageAdmin/pages/export-center/index.tsx` | 各类数据导出、报表生成（Excel/PDF） | ⭐⭐ |

### 1.4 学院端（3个页面）

| 状态 | 序号 | 页面名称 | 文件路径 | 功能描述 | 复杂度 |
|------|------|----------|----------|----------|--------|
| ⬜ | 1 | 本院招聘会列表 | `src/packageCollege/pages/jobfair-list/index.tsx` | 查看可参与的招聘会，查看本院学生参会情况 | ⭐⭐ |
| ⬜ | 2 | 本院学生提醒 | `src/packageCollege/pages/student-remind/index.tsx` | 批量提醒学生参会、投递简历，发送通知 | ⭐⭐ |
| ⬜ | 3 | 本院就业统计 | `src/packageCollege/pages/employment-stats/index.tsx` | 学院维度的就业数据统计、各专业对比 | ⭐⭐⭐ |

### 1.5 教育厅端（3个页面）

| 状态 | 序号 | 页面名称 | 文件路径 | 功能描述 | 复杂度 |
|------|------|----------|----------|----------|--------|
| ⬜ | 1 | 高校招聘会监控 | `src/packageEducation/pages/jobfair-monitor/index.tsx` | 查看各高校招聘会开展情况（场次、企业数、岗位数） | ⭐⭐⭐ |
| ⬜ | 2 | 全省统计报表 | `src/packageEducation/pages/province-stats/index.tsx` | 汇总各高校数据，生成全省招聘会统计报表 | ⭐⭐⭐ |
| ⬜ | 3 | 政策下发页 | `src/packageEducation/pages/policy-publish/index.tsx` | 下发就业政策、基层项目通知，定向推送至高校 | ⭐⭐ |

---

## 二、P1 重要实现（高频痛点）

### 2.1 学生端（2个页面）

| 状态 | 序号 | 页面名称 | 文件路径 | 功能描述 |
|------|------|----------|----------|----------|
| ✅ | 1 | 招聘会反馈 | `src/packageStudent/pages/jobfair-feedback/index.tsx` | 提交参会反馈、问题反馈（已存在） |
| ⬜ | 2 | 参会记录 | `src/packageStudent/pages/attendance-history/index.tsx` | 历史参会记录查看，签到记录 |

### 2.2 企业端（2个页面）

| 状态 | 序号 | 页面名称 | 文件路径 | 功能描述 |
|------|------|----------|----------|----------|
| ⬜ | 1 | 展位调换申请 | `src/packageEnterprise/pages/booth-change/index.tsx` | 申请更换展位位置，查看申请状态 |
| ⬜ | 2 | 录用上报页 | `src/packageEnterprise/pages/hiring-report/index.tsx` | 上报拟录用学生名单，批量导入 |

### 2.3 招就处（3个页面）

| 状态 | 序号 | 页面名称 | 文件路径 | 功能描述 |
|------|------|----------|----------|----------|
| ✅ | 1 | 黑名单管理 | `src/packageAdmin/pages/blacklist/index.tsx` | 管理黑名单企业（已存在） |
| ✅ | 2 | 数据质量检查 | `src/packageAdmin/pages/data-quality/index.tsx` | 检查数据完整性和异常（已存在） |
| ⬜ | 3 | 招聘会复盘报告 | `src/packageAdmin/pages/jobfair-review/index.tsx` | 会后自动生成复盘报告，数据可视化 |

### 2.4 学院端（2个页面）

| 状态 | 序号 | 页面名称 | 文件路径 | 功能描述 |
|------|------|----------|----------|----------|
| ⬜ | 1 | 任务接收页 | `src/packageCollege/pages/tasks/index.tsx` | 接收招就处下发的任务，查看任务列表 |
| ⬜ | 2 | 工作进度反馈 | `src/packageCollege/pages/progress-report/index.tsx` | 反馈工作完成进度，提交工作材料 |

---

## 三、P2 优化实现（辅助痛点）

| 状态 | 端 | 页面名称 | 文件路径 | 功能描述 |
|------|-----|----------|----------|----------|
| ⬜ | 学生端 | 现场服务指引 | `src/packageStudent/pages/onsite-guide/index.tsx` | 查看现场服务点位置（咨询台、打印处、卫生间） |
| ⬜ | 招就处 | 系统日志查看 | `src/packageAdmin/pages/system-logs/index.tsx` | 查看所有操作日志，追溯审核记录、数据修改 |
| ⬜ | 招就处 | 黑名单预警 | `src/packageAdmin/pages/blacklist-alert/index.tsx` | 黑名单企业尝试报名时自动预警 |

---

## 四、开发进度统计

| 类别 | 总数 | 已完成 | 进行中 | 待开发 | 完成率 |
|------|------|--------|--------|--------|--------|
| P0 学生端 | 4 | 0 | 0 | 4 | 0% |
| P0 企业端 | 4 | 0 | 0 | 4 | 0% |
| P0 招就处 | 8 | 0 | 0 | 8 | 0% |
| P0 学院端 | 3 | 0 | 0 | 3 | 0% |
| P0 教育厅 | 3 | 0 | 0 | 3 | 0% |
| P1 各端 | 9 | 2 | 0 | 7 | 22% |
| P2 各端 | 3 | 0 | 0 | 3 | 0% |
| **合计** | **34** | **2** | **0** | **32** | **6%** |

---

## 五、推荐开发顺序

### 阶段一：核心功能（优先开发）

```
招就处（4个）
├── 展位分配工作台 ⭐⭐⭐⭐ （最复杂，核心功能）
├── 现场管理看板 ⭐⭐⭐
├── 通知发布页 ⭐⭐
└── 企业报名审核 ⭐⭐⭐

学生端（3个）
├── 招聘会签到页 ⭐⭐
├── 展位图查看 ⭐⭐⭐
└── 预约企业页 ⭐⭐

企业端（3个）
├── 企业签到页 ⭐⭐
├── 展位信息页 ⭐⭐
└── 岗位手册查看 ⭐⭐
```

### 阶段二：重要功能

```
招就处
├── 岗位审核列表
├── 招聘会工作台
├── 就业数据统计
└── 数据导出中心

学院端
├── 本院招聘会列表
├── 本院学生提醒
└── 本院就业统计

企业端
├── 现场问题反馈
├── 展位调换申请
└── 录用上报页
```

### 阶段三：监管与优化

```
教育厅端
├── 高校招聘会监控
├── 全省统计报表
└── 政策下发页

P2优化
├── 现场服务指引
├── 系统日志查看
└── 各端体验优化
```

---

## 六、技术要点备注

### 展位分配工作台
- 使用 Taro Canvas 2D API 绘制展位图
- 触摸事件处理拖拽分配
- 支持自动分配算法（按报名顺序）
- 展位状态：空闲/已分配/已占用

### 现场管理看板
- WebSocket 实时数据推送
- ECharts for Taro 数据可视化
- 定时刷新机制（5秒间隔）

### 签到页面
- Taro.scanCode 扫码
- Taro.getLocation 定位校验
- Canvas 生成二维码

### 数据统计页面
- ECharts 图表展示
- 支持导出 Excel/PDF
- 按时间/学院/专业筛选

---

## 七、更新日志

| 日期 | 更新内容 |
|------|----------|
| 2026-04-01 | 创建开发清单，共34个页面（P0:22个, P1:9个, P2:3个） |

---

## 八、开发规范

### 前端开发流程
1. 创建页面文件和配置文件
2. 实现UI界面（使用 Tailwind CSS）
3. 优先复用 `@/components/ui` 组件库
4. 定义数据类型（TypeScript）
5. 模拟数据展示效果
6. 预留API调用接口

### 命名规范
- 页面文件夹：kebab-case（如 `jobfair-checkin`）
- 组件名：PascalCase
- 变量/函数：camelCase

### 提交规范
```bash
feat(student): 新增招聘会签到页面
feat(enterprise): 新增企业签到页面
feat(admin): 新增展位分配工作台
```

---

> 状态标记说明：
> - ⬜ 待开发
> - 🔄 进行中
> - ✅ 已完成
> - ⏸️ 暂停
