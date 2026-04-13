# 软件开发完整流程指南

> 本文档定义了基于 Taro + NestJS 技术栈的标准化开发流程，适用于招就处平台及后续所有项目开发。

---

## 目录

- [流程总览](#流程总览)
- [Phase 1: 需求阶段](#phase-1-需求阶段1-2-周)
- [Phase 2: 设计阶段](#phase-2-设计阶段2-3-周)
- [Phase 3: 开发阶段](#phase-3-开发阶段4-6-周)
- [Phase 4: 测试阶段](#phase-4-测试阶段1-2-周)
- [Phase 5: 上线阶段](#phase-5-上线阶段1-周)
- [项目排期参考](#项目排期参考)
- [开发流程清单](#开发流程清单)

---

## 流程总览

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                        软件开发生命周期（SDLC）                               │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  Phase 1        Phase 2        Phase 3        Phase 4        Phase 5        │
│  ┌─────┐       ┌─────┐       ┌─────┐       ┌─────┐       ┌─────┐          │
│  │需求 │  →    │设计 │  →    │开发 │  →    │测试 │  →    │上线 │          │
│  └─────┘       └─────┘       └─────┘       └─────┘       └─────┘          │
│     ↓             ↓             ↓             ↓             ↓              │
│  产品定义      技术方案      代码实现      质量保障      运维运营          │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## Phase 1: 需求阶段（1-2 周）

### 1.1 业务调研

```
┌─────────────────────────────────────────────────────────────┐
│ 输出物                                                       │
├─────────────────────────────────────────────────────────────┤
│ □ 用户访谈记录（学生/企业/学院/招就处）                        │
│ □ 竞品分析报告（BOSS直聘、实习僧、学校就业网）                 │
│ □ 业务流程图                                                 │
│ □ 功能清单（MoSCoW优先级排序）                                │
└─────────────────────────────────────────────────────────────┘
```

### 1.2 用户角色矩阵

| 角色 | 核心诉求 | 关键功能 | 优先级 |
|------|---------|---------|--------|
| 学生 | 找工作、改简历、模拟面试 | 岗位搜索、简历优化、AI面试 | P0 |
| 企业 | 招人、筛简历、发offer | 岗位发布、简历筛选、面试管理 | P0 |
| 学院 | 管学生、看数据、发通知 | 学生管理、数据看板、通知推送 | P1 |
| 招就处 | 全局管理、数据分析、审核 | 企业审核、数据统计、权限管理 | P1 |

### 1.3 MVP 定义

```
┌─────────────────────────────────────────────────────────────┐
│ MVP（最小可行产品）范围定义                                   │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│ 【必须有】Must Have (P0)                                     │
│ ├─ 学生端：注册登录、简历管理、岗位浏览、投递记录            │
│ ├─ 企业端：企业认证、岗位发布、简历查看                      │
│ └─ 管理端：用户管理、企业审核、基础数据统计                  │
│                                                              │
│ 【应该有】Should Have (P1)                                   │
│ ├─ 学生端：AI简历诊断、模拟面试、收藏夹                     │
│ ├─ 企业端：AI简历筛选、批量操作                              │
│ └─ 管理端：数据导出、公告发布                                │
│                                                              │
│ 【可以有】Could Have (P2)                                    │
│ ├─ 消息推送、校友网络、职业测评                              │
│ └─ 数据大屏、智能推荐                                       │
│                                                              │
│ 【本次不做】Won't Have (P3)                                  │
│ └─ 直播宣讲、视频面试、第三方支付                            │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

---

## Phase 2: 设计阶段（2-3 周）

### 2.1 产品原型设计

```
工具选择：
┌─────────────────────────────────────────────────────────────┐
│ 方案A：AI 快速原型（推荐用于初期验证）                         │
│ ├─ 豆包/千问：对话生成页面结构和交互逻辑                      │
│ ├─ V0.dev：生成可交互的 React 原型                           │
│ └─ 输出：低保真原型 + 交互说明文档                            │
│                                                              │
│ 方案B：专业原型工具（推荐用于正式开发）                        │
│ ├─ Figma：团队协作、组件库、高保真设计                        │
│ ├─ 墨刀/即时设计：国内替代方案                                │
│ └─ 输出：高保真原型 + 设计规范文档                            │
└─────────────────────────────────────────────────────────────┘
```

### 2.2 信息架构设计

```
学生端 TabBar 结构
├─ 首页（推荐岗位、公告、快捷入口）
├─ 岗位（搜索、筛选、列表、详情）
├─ 消息（投递状态、面试邀请、系统通知）
├─ 我的（简历、收藏、面试记录、设置）
└─ AI助手（简历诊断、模拟面试、职业规划）

企业端 TabBar 结构
├─ 首页（数据概览、待办事项）
├─ 岗位管理（发布、编辑、上下架）
├─ 简历管理（收到的简历、筛选、面试）
├─ 消息（学生咨询、系统通知）
└─ 我的（企业资料、认证状态、设置）

管理端（Web后台）
├─ 工作台（数据大屏、待审核）
├─ 学生管理
├─ 企业管理
├─ 岗位管理
├─ 招聘会管理
└─ 系统设置
```

### 2.3 数据库设计

#### 设计原则

```
┌─────────────────────────────────────────────────────────────┐
│ 1. 先画 ER 图，再建表                                        │
│ 2. 遵循第三范式，适度反范式优化查询                           │
│ 3. 预留扩展字段（JSON类型）                                   │
│ 4. 统一字段命名规范（snake_case）                            │
│ 5. 必备字段：id, created_at, updated_at, deleted_at         │
└─────────────────────────────────────────────────────────────┘
```

#### 核心表结构

```sql
-- 用户表（多角色统一）
CREATE TABLE users (
  id BIGSERIAL PRIMARY KEY,
  phone VARCHAR(20) UNIQUE NOT NULL,
  password_hash VARCHAR(255),
  role VARCHAR(20) NOT NULL CHECK (role IN ('student', 'enterprise', 'college', 'admin')),
  status VARCHAR(20) DEFAULT 'active',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  deleted_at TIMESTAMPTZ
);

-- 学生表
CREATE TABLE students (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT REFERENCES users(id),
  name VARCHAR(50),
  gender VARCHAR(10),
  birth_date DATE,
  college VARCHAR(100),        -- 学院
  major VARCHAR(100),          -- 专业
  grade VARCHAR(20),           -- 年级
  education VARCHAR(20),       -- 学历层次（本科/硕士/博士）
  graduate_year INT,           -- 毕业年份
  email VARCHAR(100),
  avatar VARCHAR(500),
  skills TEXT[],               -- 技能标签数组
  target_positions TEXT[],     -- 意向岗位数组
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 企业表
CREATE TABLE companies (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT REFERENCES users(id),
  company_name VARCHAR(200) NOT NULL,
  credit_code VARCHAR(50),     -- 统一社会信用代码
  industry VARCHAR(100),
  scale VARCHAR(50),           -- 规模（0-50/50-200/200-500/500+）
  description TEXT,
  logo VARCHAR(500),
  contact_person VARCHAR(50),
  contact_phone VARCHAR(20),
  contact_email VARCHAR(100),
  address VARCHAR(500),
  verification_status VARCHAR(20) DEFAULT 'pending',
  verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 简历表
CREATE TABLE resumes (
  id BIGSERIAL PRIMARY KEY,
  student_id BIGINT REFERENCES students(id),
  title VARCHAR(100),
  summary TEXT,
  education JSONB,
  work_experience JSONB,
  project_experience JSONB,
  skills TEXT[],
  certificates TEXT[],
  honors TEXT[],
  is_default BOOLEAN DEFAULT FALSE,
  version INT DEFAULT 1,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  deleted_at TIMESTAMPTZ
);

-- 岗位表
CREATE TABLE jobs (
  id BIGSERIAL PRIMARY KEY,
  company_id BIGINT REFERENCES companies(id),
  title VARCHAR(200) NOT NULL,
  category VARCHAR(100),
  type VARCHAR(50),
  salary_min INT,
  salary_max INT,
  salary_months INT DEFAULT 12,
  city VARCHAR(100),
  address VARCHAR(500),
  education_required VARCHAR(50),
  experience_required VARCHAR(50),
  description TEXT,
  requirements TEXT,
  benefits TEXT[],
  tags TEXT[],
  headcount INT DEFAULT 1,
  status VARCHAR(20) DEFAULT 'draft',
  published_at TIMESTAMPTZ,
  expired_at TIMESTAMPTZ,
  view_count INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  deleted_at TIMESTAMPTZ
);

-- 投递记录表
CREATE TABLE applications (
  id BIGSERIAL PRIMARY KEY,
  job_id BIGINT REFERENCES jobs(id),
  student_id BIGINT REFERENCES students(id),
  resume_id BIGINT REFERENCES resumes(id),
  status VARCHAR(20) DEFAULT 'pending',
  cover_letter TEXT,
  viewed_at TIMESTAMPTZ,
  status_changed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(job_id, student_id)
);

-- 面试记录表
CREATE TABLE interviews (
  id BIGSERIAL PRIMARY KEY,
  application_id BIGINT REFERENCES applications(id),
  type VARCHAR(50),
  round INT,
  scheduled_at TIMESTAMPTZ,
  location VARCHAR(500),
  interviewer VARCHAR(100),
  status VARCHAR(20),
  feedback TEXT,
  rating INT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 收藏表
CREATE TABLE favorites (
  id BIGSERIAL PRIMARY KEY,
  student_id BIGINT REFERENCES students(id),
  job_id BIGINT REFERENCES jobs(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(student_id, job_id)
);

-- 消息通知表
CREATE TABLE notifications (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT REFERENCES users(id),
  type VARCHAR(50),
  title VARCHAR(200),
  content TEXT,
  data JSONB,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- AI 分析记录表
CREATE TABLE ai_analysis_logs (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT REFERENCES users(id),
  type VARCHAR(50),
  input_data JSONB,
  output_data JSONB,
  workflow_id VARCHAR(100),
  execute_id VARCHAR(100),
  token_usage INT,
  duration_ms INT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

#### ER 图核心关系

```
                    ┌─────────┐
                    │  users  │
                    └────┬────┘
                         │
          ┌──────────────┼──────────────┐
          │              │              │
    ┌─────┴─────┐  ┌─────┴─────┐  ┌─────┴─────┐
    │ students  │  │ companies │  │  admins   │
    └─────┬─────┘  └─────┬─────┘  └───────────┘
          │              │
    ┌─────┴─────┐  ┌─────┴─────┐
    │ resumes   │  │   jobs    │
    └─────┬─────┘  └─────┬─────┘
          │              │
          └──────┬───────┘
                 │
          ┌──────┴──────┐
          │applications │
          └──────┬──────┘
                 │
          ┌──────┴──────┐
          │ interviews  │
          └─────────────┘
```

### 2.4 API 接口设计

#### 设计原则

```
┌─────────────────────────────────────────────────────────────┐
│ 1. RESTful 规范                                             │
│    - GET 查询、POST 创建、PUT 更新、DELETE 删除              │
│    - 路径用名词复数，如 /api/jobs, /api/resumes              │
│                                                              │
│ 2. 统一响应格式                                              │
│    { code: 200, msg: "success", data: {...} }               │
│                                                              │
│ 3. 分页、排序、筛选统一参数                                   │
│    ?page=1&pageSize=20&sortBy=created_at&order=desc         │
│                                                              │
│ 4. 接口版本控制（可选）                                       │
│    /api/v1/jobs 或 Header: Accept-Version: v1               │
│                                                              │
│ 5. 先写接口文档，再开发（OpenAPI/Swagger）                    │
└─────────────────────────────────────────────────────────────┘
```

#### API 分类设计

```
一、基础 CRUD API（原生 NestJS 实现）
┌─────────────────────────────────────────────────────────────┐
│ 认证模块                                                     │
│ POST   /api/auth/login              手机号登录               │
│ POST   /api/auth/register           用户注册                 │
│ POST   /api/auth/sms-code           发送验证码               │
│ POST   /api/auth/refresh-token      刷新Token               │
│ POST   /api/auth/logout             退出登录                 │
│                                                              │
│ 学生模块                                                     │
│ GET    /api/students/profile        获取个人信息             │
│ PUT    /api/students/profile        更新个人信息             │
│ GET    /api/students/resumes        获取简历列表             │
│ POST   /api/students/resumes        创建简历                 │
│ PUT    /api/students/resumes/:id    更新简历                 │
│ DELETE /api/students/resumes/:id    删除简历                 │
│ GET    /api/students/applications   获取投递记录             │
│ GET    /api/students/favorites      获取收藏列表             │
│ POST   /api/students/favorites      添加收藏                 │
│ DELETE /api/students/favorites/:id  取消收藏                 │
│                                                              │
│ 企业模块                                                     │
│ GET    /api/companies/profile       获取企业信息             │
│ PUT    /api/companies/profile       更新企业信息             │
│ GET    /api/companies/jobs          获取岗位列表             │
│ POST   /api/companies/jobs          发布岗位                 │
│ PUT    /api/companies/jobs/:id      更新岗位                 │
│ DELETE /api/companies/jobs/:id      删除岗位                 │
│ GET    /api/companies/applications  获取收到的简历           │
│ PUT    /api/companies/applications/:id/status  更新投递状态  │
│                                                              │
│ 岗位模块                                                     │
│ GET    /api/jobs                    岗位列表（搜索筛选）      │
│ GET    /api/jobs/:id                岗位详情                 │
│ POST   /api/jobs/:id/apply          投递岗位                 │
│                                                              │
│ 文件模块                                                     │
│ POST   /api/files/upload            文件上传                 │
│ GET    /api/files/:id               文件下载                 │
└─────────────────────────────────────────────────────────────┘

二、AI 工作流 API（调用 Coze 工作流）
┌─────────────────────────────────────────────────────────────┐
│ POST   /api/ai/resume-diagnosis     简历诊断                 │
│ POST   /api/ai/resume-match         简历岗位匹配分析         │
│ POST   /api/ai/resume-optimize      简历优化建议             │
│ POST   /api/ai/interview/questions  生成面试题目             │
│ POST   /api/ai/interview/evaluate   面试评估报告             │
│ POST   /api/ai/career-planning      职业规划建议             │
│ POST   /api/ai/jd-generate          生成招聘JD              │
│ POST   /api/ai/candidate-compare    候选人对比分析           │
└─────────────────────────────────────────────────────────────┘

三、管理后台 API（权限控制）
┌─────────────────────────────────────────────────────────────┐
│ 数据统计                                                     │
│ GET    /api/admin/dashboard         数据大屏                 │
│ GET    /api/admin/statistics        统计报表                 │
│                                                              │
│ 用户管理                                                     │
│ GET    /api/admin/students          学生列表                 │
│ PUT    /api/admin/students/:id      更新学生信息             │
│ GET    /api/admin/companies         企业列表                 │
│ PUT    /api/admin/companies/:id/verify  审核企业认证         │
│                                                              │
│ 内容管理                                                     │
│ GET    /api/admin/jobs              岗位管理                 │
│ PUT    /api/admin/jobs/:id/status   审核岗位                 │
│ POST   /api/admin/notices           发布公告                 │
│ GET    /api/admin/jobfairs          招聘会管理               │
│                                                              │
│ 系统管理                                                     │
│ GET    /api/admin/logs              操作日志                 │
│ GET    /api/admin/configs           系统配置                 │
│ PUT    /api/admin/configs           更新配置                 │
└─────────────────────────────────────────────────────────────┘
```

### 2.5 技术方案设计

```
┌─────────────────────────────────────────────────────────────┐
│ 技术选型                                                     │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│ 前端                                                         │
│ ├─ 小程序：Taro 4 + React 18 + TypeScript                   │
│ ├─ 管理后台：React Admin / Vue Admin（可选）                 │
│ ├─ UI组件：shadcn/ui（Tailwind 风格）                        │
│ ├─ 状态管理：Zustand / React Context                        │
│ └─ 图表：ECharts / Recharts                                 │
│                                                              │
│ 后端                                                         │
│ ├─ 框架：NestJS 10                                          │
│ ├─ 数据库：PostgreSQL 15（Supabase 托管）                    │
│ ├─ ORM：Drizzle ORM                                         │
│ ├─ 缓存：Redis（可选）                                       │
│ ├─ 文件存储：TOS 对象存储                                    │
│ └─ 实时通信：WebSocket（面试消息推送）                        │
│                                                              │
│ AI 能力                                                      │
│ ├─ Coze 工作流（复杂AI流程）                                 │
│ ├─ LLM SDK：coze-coding-dev-sdk                             │
│ └─ ASR/TTS：Coze 语音服务                                    │
│                                                              │
│ 基础设施                                                     │
│ ├─ 部署：Docker + 云服务器                                   │
│ ├─ CI/CD：GitHub Actions / GitLab CI                        │
│ ├─ 监控：Sentry 错误监控                                     │
│ └─ 日志：ELK / 云日志服务                                    │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

---

## Phase 3: 开发阶段（4-6 周）

### 3.1 开发顺序策略

```
┌─────────────────────────────────────────────────────────────┐
│                     开发优先级矩阵                           │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  优先级1：基础设施（第1周）                                   │
│  ├─ 项目初始化（coze init）                                  │
│  ├─ 数据库表结构创建                                         │
│  ├─ 用户认证模块（登录/注册/Token）                          │
│  └─ 文件上传模块                                             │
│                                                              │
│  优先级2：核心业务（第2-3周）                                 │
│  ├─ 学生端：简历管理、岗位浏览、投递                         │
│  ├─ 企业端：企业认证、岗位发布、简历查看                     │
│  └─ 基础 API 接口                                            │
│                                                              │
│  优先级3：AI 功能（第4周）                                    │
│  ├─ Coze 工作流创建                                          │
│  ├─ AI 接口对接                                              │
│  └─ AI 功能前端页面                                          │
│                                                              │
│  优先级4：管理后台（第5周）                                   │
│  ├─ 数据统计大屏                                             │
│  ├─ 用户管理                                                 │
│  └─ 内容审核                                                 │
│                                                              │
│  优先级5：优化完善（第6周）                                   │
│  ├─ 性能优化                                                 │
│  ├─ 权限完善                                                 │
│  └─ Bug 修复                                                 │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

### 3.2 前后端协作模式

```
模式一：串行开发（适合单人/小团队）
┌─────────────────────────────────────────────────────────────┐
│ 数据库 → 后端 API → 前端页面 → 联调测试                      │
│                                                              │
│ 优点：思路清晰，返工少                                       │
│ 缺点：周期较长                                               │
└─────────────────────────────────────────────────────────────┘

模式二：并行开发（适合多人团队）
┌─────────────────────────────────────────────────────────────┐
│         ┌─ 前端开发（基于 Mock 数据）                         │
│ 数据库 ─┤                                                    │
│         └─ 后端开发（API 实现）                               │
│                   ↓                                          │
│              接口联调                                         │
│                                                              │
│ 优点：效率高，并行推进                                       │
│ 缺点：需要提前定义好接口契约                                  │
└─────────────────────────────────────────────────────────────┘
```

### 3.3 Coze 工作流开发流程

```
┌─────────────────────────────────────────────────────────────┐
│ Coze 工作流开发标准流程                                       │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│ Step 1: 需求分析                                             │
│ ├─ 明确输入参数                                              │
│ ├─ 明确输出格式                                              │
│ └─ 明确处理逻辑                                              │
│                                                              │
│ Step 2: 工作流设计                                           │
│ ├─ 画流程图（开始→处理→结束）                                 │
│ ├─ 确定节点类型（LLM/代码/条件/工具）                         │
│ └─ 设计节点间的数据流转                                      │
│                                                              │
│ Step 3: 平台实现                                             │
│ ├─ 创建工作流                                                │
│ ├─ 配置开始节点参数                                          │
│ ├─ 逐个添加处理节点                                          │
│ └─ 配置结束节点输出                                          │
│                                                              │
│ Step 4: 测试验证                                             │
│ ├─ 使用测试数据运行                                          │
│ ├─ 检查输出格式                                              │
│ └─ 记录 Workflow ID                                          │
│                                                              │
│ Step 5: API 对接                                             │
│ ├─ 后端创建 Adapter 封装调用                                  │
│ ├─ 创建测试接口验证                                          │
│ └─ 前端对接调用                                              │
│                                                              │
│ 示例：简历诊断工作流                                         │
│ ┌─────────────────────────────────────────────────────────┐ │
│ │ 输入：resume_text (简历文本)                             │ │
│ │                                                         │ │
│ │ [开始] → [LLM:分析简历] → [代码:格式化输出] → [结束]     │ │
│ │                                                         │ │
│ │ 输出：{ label, score, analysis, suggestions }           │ │
│ └─────────────────────────────────────────────────────────┘ │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

### 3.4 代码规范

#### 目录结构规范

```
project/
├── src/
│   ├── pages/              # 页面
│   │   └── index/
│   │       ├── index.tsx       # 页面组件
│   │       ├── index.config.ts # 页面配置
│   │       └── index.css       # 页面样式（可选）
│   ├── components/         # 组件
│   │   ├── ui/                 # 通用UI组件（@/components/ui）
│   │   └── business/           # 业务组件
│   ├── hooks/              # 自定义Hooks
│   ├── stores/             # 状态管理
│   ├── services/           # 服务层
│   ├── utils/              # 工具函数
│   └── types/              # 类型定义
│
├── server/                 # 后端
│   └── src/
│       ├── modules/            # 业务模块
│       │   ├── student/
│       │   │   ├── student.module.ts
│       │   │   ├── student.controller.ts
│       │   │   ├── student.service.ts
│       │   │   └── dto/
│       │   └── ...
│       ├── common/             # 公共模块
│       │   ├── decorators/
│       │   ├── filters/
│       │   ├── guards/
│       │   ├── interceptors/
│       │   └── pipes/
│       └── storage/            # 存储层
│
└── docs/                   # 文档
    ├── api/                    # API文档
    ├── db/                     # 数据库文档
    └── design/                 # 设计文档
```

#### 命名规范

```
├── 文件名：kebab-case（user-profile.tsx）
├── 组件名：PascalCase（UserProfile）
├── 变量名：camelCase（userName）
├── 常量名：UPPER_SNAKE_CASE（API_BASE_URL）
├── 类型名：PascalCase（UserInfo）
└── 数据库表名：snake_case（user_profiles）
```

#### Git 提交规范

```
feat: 新增功能
fix: 修复Bug
docs: 文档更新
style: 代码格式调整
refactor: 代码重构
test: 测试相关
chore: 构建/工具相关
```

---

## Phase 4: 测试阶段（1-2 周）

### 4.1 测试策略

```
┌─────────────────────────────────────────────────────────────┐
│ 测试金字塔                                                   │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│                      ┌─────────┐                             │
│                      │  E2E   │  10%                         │
│                      │  测试   │  端到端流程                  │
│                 ┌────┴─────────┴────┐                        │
│                 │    集成测试      │  20%                    │
│                 │  API/数据库测试  │                         │
│            ┌────┴──────────────────┴────┐                    │
│            │        单元测试           │  70%                │
│            │   函数/组件/工具类测试    │                      │
│            └───────────────────────────┘                     │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

### 4.2 测试用例

#### 功能测试

```
1. 认证模块
┌─────────────────────────────────────────────────────────────┐
│ □ 手机号格式校验                                             │
│ □ 验证码发送频率限制（60秒）                                  │
│ □ 登录成功返回Token                                          │
│ □ Token 过期自动刷新                                         │
│ □ 不同角色权限隔离                                           │
└─────────────────────────────────────────────────────────────┘

2. 简历模块
┌─────────────────────────────────────────────────────────────┐
│ □ 简历创建/编辑/删除                                         │
│ □ 简历字段校验（必填项、长度限制）                            │
│ □ 简历设为默认                                               │
│ □ 简历文件上传（PDF/Word）                                   │
│ □ 简历文件解析                                               │
└─────────────────────────────────────────────────────────────┘

3. 岗位模块
┌─────────────────────────────────────────────────────────────┐
│ □ 岗位搜索（关键词、城市、学历、薪资范围）                    │
│ □ 岗位详情展示                                               │
│ □ 岗位投递（简历选择、投递限制）                              │
│ □ 投递状态流转                                               │
└─────────────────────────────────────────────────────────────┘

4. AI 功能
┌─────────────────────────────────────────────────────────────┐
│ □ 简历诊断返回结构化报告                                     │
│ □ 岗位匹配返回评分和建议                                     │
│ □ 面试题目生成符合岗位要求                                   │
│ □ 异常处理（工作流超时、失败）                                │
└─────────────────────────────────────────────────────────────┘
```

#### 边界测试

```
┌─────────────────────────────────────────────────────────────┐
│ □ 超长文本输入                                               │
│ □ 特殊字符处理                                               │
│ □ 空值/Null 处理                                             │
│ □ 并发操作（重复投递、重复收藏）                              │
│ □ 文件大小限制                                               │
│ □ 文件类型限制                                               │
└─────────────────────────────────────────────────────────────┘
```

#### 性能测试

```
┌─────────────────────────────────────────────────────────────┐
│ □ 接口响应时间 < 500ms（非AI接口）                           │
│ □ AI 接口响应时间 < 10s                                      │
│ □ 列表加载（分页、虚拟列表）                                  │
│ □ 图片懒加载                                                 │
│ □ 首屏加载时间 < 3s                                          │
└─────────────────────────────────────────────────────────────┘
```

#### 兼容性测试

```
┌─────────────────────────────────────────────────────────────┐
│ □ 微信小程序（iOS/Android）                                  │
│ □ H5（主流浏览器）                                           │
│ □ 不同屏幕尺寸适配                                           │
│ □ 深色模式适配                                               │
└─────────────────────────────────────────────────────────────┘
```

### 4.3 Bug 修复流程

```
发现Bug → 记录Issue → 分析原因 → 修复代码 → 编写测试 → 验证修复 → 关闭Issue

Bug 优先级定义：
├─ P0（紧急）：系统崩溃、数据丢失、安全漏洞 → 立即修复
├─ P1（高）：核心功能异常 → 当天修复
├─ P2（中）：次要功能异常 → 3天内修复
└─ P3（低）：UI瑕疵、优化建议 → 排期修复
```

---

## Phase 5: 上线阶段（1 周）

### 5.1 上线前检查清单

```
┌─────────────────────────────────────────────────────────────┐
│ 上线前必检项                                                 │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│ 安全检查                                                     │
│ □ SQL注入防护（参数化查询/ORM）                              │
│ □ XSS防护（输出转义）                                        │
│ □ CSRF防护（Token验证）                                      │
│ □ 敏感信息加密存储                                           │
│ □ 接口限流                                                   │
│ □ 生产环境关闭调试信息                                       │
│                                                              │
│ 配置检查                                                     │
│ □ 环境变量正确配置                                           │
│ □ 数据库连接池配置                                           │
│ □ 日志级别设置（生产用 info/error）                          │
│ □ 错误监控接入（Sentry）                                     │
│                                                              │
│ 性能检查                                                     │
│ □ 静态资源CDN加速                                            │
│ □ 接口缓存策略                                               │
│ □ 数据库索引优化                                             │
│ □ 图片压缩                                                   │
│                                                              │
│ 小程序特有                                                   │
│ □ 域名备案                                                   │
│ □ 业务域名配置                                               │
│ □ 隐私协议                                                   │
│ □ 用户协议                                                   │
│ □ 敏感权限申请说明                                           │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

### 5.2 部署架构

```
┌─────────────────────────────────────────────────────────────┐
│ 生产环境架构                                                 │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│                      ┌─────────────┐                         │
│                      │   用户请求   │                         │
│                      └──────┬──────┘                         │
│                             │                                │
│                      ┌──────┴──────┐                         │
│                      │   Nginx     │  反向代理、SSL          │
│                      └──────┬──────┘                         │
│                             │                                │
│              ┌──────────────┼──────────────┐                 │
│              │              │              │                 │
│       ┌──────┴──────┐ ┌─────┴──────┐ ┌─────┴──────┐         │
│       │  前端静态    │ │  后端API   │ │  管理后台   │         │
│       │  (CDN)      │ │  (NestJS)  │ │  (Web)     │         │
│       └─────────────┘ └──────┬─────┘ └────────────┘         │
│                              │                               │
│                       ┌──────┴──────┐                        │
│                       │  PostgreSQL │  主数据库              │
│                       └──────┬──────┘                        │
│                              │                               │
│                       ┌──────┴──────┐                        │
│                       │   Redis     │  缓存（可选）          │
│                       └─────────────┘                        │
│                                                              │
│ 外部服务                                                     │
│ ├─ Coze AI 工作流                                           │
│ ├─ TOS 对象存储                                              │
│ ├─ 短信服务                                                  │
│ └─ 微信开放平台                                              │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

### 5.3 监控与运维

```
┌─────────────────────────────────────────────────────────────┐
│ 监控体系                                                     │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│ 应用监控                                                     │
│ ├─ 错误监控：Sentry（自动捕获异常）                          │
│ ├─ 性能监控：接口响应时间、慢查询                            │
│ └─ 业务监控：注册量、投递量、活跃用户                        │
│                                                              │
│ 服务器监控                                                   │
│ ├─ CPU/内存/磁盘使用率                                       │
│ ├─ 网络流量                                                  │
│ └─ 进程状态                                                  │
│                                                              │
│ 日志管理                                                     │
│ ├─ 访问日志（Nginx）                                         │
│ ├─ 应用日志（NestJS）                                        │
│ └─ 错误日志（单独收集）                                      │
│                                                              │
│ 告警策略                                                     │
│ ├─ 错误率超过阈值 → 钉钉/企微通知                            │
│ ├─ 接口响应超时 → 邮件通知                                   │
│ └─ 服务器资源告警 → 短信通知                                 │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

### 5.4 数据备份

```
┌─────────────────────────────────────────────────────────────┐
│ 备份策略                                                     │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│ 数据库备份                                                   │
│ ├─ 每日全量备份（凌晨执行）                                   │
│ ├─ 每小时增量备份                                            │
│ ├─ 备份保留30天                                              │
│ └─ 异地备份（可选）                                          │
│                                                              │
│ 文件备份                                                     │
│ ├─ TOS 对象存储自动冗余                                      │
│ └─ 定期检查存储空间                                          │
│                                                              │
│ 恢复演练                                                     │
│ └─ 每月进行一次备份恢复测试                                  │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

---

## 项目排期参考

```
┌─────────────────────────────────────────────────────────────┐
│ 招就处平台开发排期（总计 8-10 周）                            │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│ Phase 1: 需求阶段（1-2周）                                    │
│ ├─ Week 1: 业务调研、用户访谈、竞品分析                       │
│ └─ Week 2: MVP定义、功能清单、优先级排序                      │
│                                                              │
│ Phase 2: 设计阶段（2-3周）                                    │
│ ├─ Week 3: 原型设计、交互设计、设计规范                       │
│ └─ Week 4: 数据库设计、API设计、技术方案                      │
│                                                              │
│ Phase 3: 开发阶段（4-6周）                                    │
│ ├─ Week 5: 基础设施、认证模块、文件模块                       │
│ ├─ Week 6: 学生端核心功能                                    │
│ ├─ Week 7: 企业端核心功能                                    │
│ ├─ Week 8: AI功能、工作流对接                                │
│ └─ Week 9-10: 管理后台、优化完善                             │
│                                                              │
│ Phase 4: 测试阶段（1-2周）                                    │
│ ├─ Week 11: 功能测试、Bug修复                                │
│ └─ Week 12: 性能测试、兼容性测试                             │
│                                                              │
│ Phase 5: 上线阶段（1周）                                      │
│ └─ Week 13: 部署上线、监控配置、试运行                        │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

---

## 开发流程清单

```
┌─────────────────────────────────────────────────────────────┐
│                     完整开发流程清单                          │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│ □ Phase 1: 需求阶段                                          │
│   □ 用户调研访谈                                             │
│   □ 竞品分析报告                                             │
│   □ 业务流程图                                               │
│   □ MVP范围定义                                              │
│   □ 功能清单（MoSCoW排序）                                   │
│                                                              │
│ □ Phase 2: 设计阶段                                          │
│   □ 信息架构图                                               │
│   □ 页面流程图                                               │
│   □ 高保真原型（Figma）                                      │
│   □ 设计规范文档                                             │
│   □ 数据库ER图                                               │
│   □ 建表SQL脚本                                              │
│   □ API接口文档（OpenAPI）                                   │
│   □ 技术架构图                                               │
│   □ 开发计划排期                                             │
│                                                              │
│ □ Phase 3: 开发阶段                                          │
│   □ 项目初始化（coze init）                                  │
│   □ 数据库表创建                                             │
│   □ 认证模块开发                                             │
│   □ 文件上传模块                                             │
│   □ 核心业务模块                                             │
│   □ Coze工作流创建                                           │
│   □ AI功能对接                                               │
│   □ 管理后台开发                                             │
│   □ 前后端联调                                               │
│                                                              │
│ □ Phase 4: 测试阶段                                          │
│   □ 功能测试用例                                             │
│   □ 边界测试                                                 │
│   □ 性能测试                                                 │
│   □ 兼容性测试                                               │
│   □ Bug修复                                                  │
│                                                              │
│ □ Phase 5: 上线阶段                                          │
│   □ 安全检查                                                 │
│   □ 配置检查                                                 │
│   □ 性能优化                                                 │
│   □ 小程序审核材料                                           │
│   □ 部署上线                                                 │
│   □ 监控配置                                                 │
│   □ 备份策略                                                 │
│   □ 运维文档                                                 │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

---

## 附录

### A. 推荐工具清单

| 类别 | 工具 | 用途 |
|------|------|------|
| 原型设计 | Figma、墨刀 | 高保真原型 |
| AI 原型 | V0.dev、豆包 | 快速生成原型 |
| API 文档 | Swagger、Apifox | 接口文档管理 |
| 数据库设计 | dbdiagram.io | ER 图绘制 |
| 项目管理 | Notion、飞书 | 任务追踪 |
| 代码管理 | Git、GitHub | 版本控制 |
| 错误监控 | Sentry | 异常捕获 |
| 日志管理 | ELK、阿里云日志 | 日志分析 |

### B. 参考资料

- [Taro 官方文档](https://docs.taro.zone/)
- [NestJS 官方文档](https://nestjs.com/)
- [Coze 开发文档](https://www.coze.cn/docs)
- [PostgreSQL 官方文档](https://www.postgresql.org/docs/)
- [OpenAPI 规范](https://swagger.io/specification/)

---

> 文档版本: v1.0
> 最后更新: 2024年4月
> 适用项目: 招就处平台及后续所有项目
