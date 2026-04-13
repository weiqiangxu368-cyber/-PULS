# 高校就业服务平台 - 未完善功能清单

> 更新时间: 2025-03-29
> 统计: 后端 TODO 15处，模拟数据 52处

---

## 🔴 P0级 - 数据库对接（核心功能）

### 1. 用户认证与权限
- [ ] **微信小程序登录**
  - 文件: `server/src/modules/auth/auth.service.ts`
  - 状态: 框架已搭建，需对接微信 OAuth API
  - 缺少: `WX_APP_ID` 和 `WX_APP_SECRET` 配置

- [ ] **账号密码登录**
  - 文件: `server/src/modules/auth/auth.service.ts`
  - 状态: 框架已搭建，需对接 users 表
  - 缺少: 真实用户数据验证

### 2. 核心数据表对接
- [ ] **学生信息管理**
  - 文件: `server/src/student/student.service.ts`
  - TODO 数量: 8处
  - 问题: 使用模拟数据，未查询 Supabase
  - 涉及功能:
    - 简历管理
    - 投递记录
    - 收藏列表
    - 协议管理

- [ ] **企业信息管理**
  - 文件: `server/src/modules/enterprise-*.service.ts`
  - 状态: 部分使用模拟数据
  - 涉及功能:
    - 职位发布
    - 简历筛选
    - 面试安排

- [ ] **招聘会管理**
  - 文件: `server/src/modules/student-jobfair-enhance/student-jobfair-enhance.service.ts`
  - 状态: 使用模拟数据
  - 涉及功能:
    - 招聘会列表
    - 展位预约
    - 排队叫号（WebSocket 已实现框架）

- [ ] **协议管理**
  - 文件: `server/src/student/student.service.ts`
  - TODO: `getAgreements`, `getAgreementDetail`, `createAgreement`, `signAgreement`
  - 状态: 全部使用模拟数据

### 3. 数据统计与报表
- [ ] **学生数据中心**
  - 文件: `server/src/student/student.service.ts:2150`
  - TODO: `getDataCenterStats` - 后续对接真实数据库和AI分析

- [ ] **学院就业统计**
  - 文件: `server/src/modules/college-*/college-*.service.ts`
  - 状态: 图表组件已完善，数据源为模拟数据

- [ ] **招就处统计报表**
  - 文件: `server/src/modules/admin-statistics/admin-statistics.service.ts`
  - 状态: 框架已搭建，数据源为模拟数据

---

## 🟡 P1级 - AI功能对接

### 1. 简历智能服务（已部分对接）
- [x] **LLM 服务封装** - 已完成
  - 文件: `server/src/modules/ai/services/llm.service.ts`
  - 支持模型: 豆包、千问、DeepSeek
  - 环境变量: ✅ 已配置

- [ ] **简历优化**
  - 文件: `server/src/student/student.service.ts:342`
  - TODO: `optimizeResume` - 后续对接真实AI大模型
  - 状态: 返回模拟优化建议

- [ ] **简历诊断**
  - 文件: `server/src/student/student.service.ts:530`
  - TODO: `diagnosisResume` - 后续对接真实AI大模型
  - 状态: 返回模拟诊断结果

- [ ] **简历生成**
  - 文件: `server/src/modules/student-aiassist/student-aiassist.service.ts`
  - 状态: LangGraph 工作流已实现 ✅
  - 模板: 6套 HTML 模板已集成 ✅

### 2. 岗位智能匹配
- [ ] **AI岗位匹配**
  - 文件: `server/src/student/student.service.ts:52`
  - TODO: `getMatchedJobs` - 后续对接真实数据库和AI算法
  - 状态: 返回模拟匹配结果

### 3. 面试智能助手
- [ ] **面试题目生成**
  - 文件: `server/src/student/student.service.ts:845`
  - TODO: `getInterviewQuestions` - 后续对接真实AI大模型生成题目
  - 状态: 返回预设题库

- [ ] **面试报告生成**
  - 文件: `server/src/student/student.service.ts:1061`
  - TODO: `generateInterviewReport` - 后续对接真实AI大模型评估回答
  - 状态: 返回模拟评估结果

### 4. 企业AI助手
- [ ] **JD智能生成**
  - 文件: `server/src/jd-assistant/jd-assistant.service.ts:31`
  - TODO: 对接豆包大模型API
  - 状态: 返回模板化的职位描述

### 5. 百炼智能体
- [x] **百炼智能体集成**
  - 文件: `server/src/modules/ai/adapters/bailian.adapter.ts`
  - 状态: ✅ 已对接
  - 环境变量: ✅ 已配置 `BAILIAN_API_KEY`, `BAILIAN_APP_ID`

---

## 🟢 P2级 - 各端功能完善

### 1. 文件处理功能
- [ ] **简历文件上传**
  - 文件: `src/pages/enterprise/certification/index.tsx:185`
  - TODO: 对接真实上传接口
  - 状态: 上传逻辑已注释

- [ ] **简历文件导出**
  - 文件: `server/src/student/student.service.ts:1307`
  - TODO: `exportResume` - 后续对接真实文件生成服务
  - 状态: 返回模拟文件路径

- [ ] **企业资质文件上传**
  - 文件: `server/src/modules/enterprise-profile/enterprise-profile.service.ts`
  - 状态: 使用模拟数据

- [ ] **学生批量导入**
  - 文件: `server/src/modules/college-student-import/college-student-import.service.ts`
  - 状态: Excel 解析逻辑已实现，数据库写入待完善

### 2. 录音功能
- [ ] **面试录音**
  - 文件: `src/pages/student/interview/index.tsx:246,254`
  - TODO: 实际项目中需要调用录音API
  - 状态: 使用 Toast 模拟录音状态
  - 平台兼容: 需要实现跨端适配（H5/小程序）

### 3. 消息推送
- [ ] **消息通知服务**
  - 文件: `server/src/modules/education/education.service.ts:754`
  - TODO: 实现消息推送逻辑
  - 状态: 仅创建通知记录，未实际推送

- [ ] **企业审核通知**
  - 文件: `server/src/modules/admin-enterprise/admin-enterprise.service.ts:292`
  - TODO: 发送审核结果通知给企业
  - 状态: 注释状态

### 4. 数据备份与恢复
- [ ] **数据库备份**
  - 文件: `server/src/modules/admin-backup/admin-backup.service.ts`
  - TODO: 执行真实的 pg_dump 命令
  - 状态: 返回模拟备份列表

- [ ] **数据恢复**
  - 文件: `server/src/modules/admin-backup/admin-backup.service.ts`
  - 状态: 框架已搭建，未实现真实恢复逻辑

### 5. 系统日志
- [x] **操作日志记录**
  - 文件: `server/src/modules/admin-logs/admin-logs.service.ts`
  - 状态: ✅ 已实现查询接口
  - 问题: 需要各模块调用日志记录方法

---

## 📊 数据库表状态

### 已创建表（需验证数据）
- `users` - 用户表
- `students` - 学生表
- `enterprises` - 企业表
- `colleges` - 学院表
- `jobs` - 岗位表
- `applications` - 投递记录表
- `resumes` - 简历表
- `job_fairs` - 招聘会表
- `agreements` - 协议表

### RLS 策略状态
- [x] 核心表 RLS 已配置（场景A：公开读写）
- [ ] 应用层权限控制逻辑待完善

---

## 🎯 优先级建议

### 第一优先级（核心业务流程）
1. **学生投递流程** - 简历上传 → 岗位申请 → 状态跟踪
2. **企业招聘流程** - 职位发布 → 简历筛选 → 面试安排
3. **数据统计** - 学院端/招就处端核心数据源对接

### 第二优先级（AI增强功能）
1. **简历智能服务** - 优化、诊断、生成（LangGraph 已就绪）
2. **岗位匹配** - 基于简历的智能推荐
3. **面试助手** - 题目生成、评估报告

### 第三优先级（完善体验）
1. 文件上传/下载
2. 消息推送
3. 录音功能
4. 数据备份

---

## 📝 开发规范提醒

1. **数据库操作**
   - 必须使用 `getSupabaseClient()` 获取客户端
   - 禁止直接使用其他 ORM 或 SQL 语句
   - 参考: `server/src/storage/database/supabase-client.ts`

2. **AI 模型调用**
   - 必须使用 `LlmService.invoke()` 统一入口
   - 禁止直接调用第三方 API
   - 参考: `server/src/modules/ai/services/llm.service.ts`

3. **环境变量**
   - 所有敏感信息通过 Coze 平台配置
   - 禁止在代码中硬编码密钥
   - 参考: `server/.env`

---

## 📈 完成度统计

| 模块 | 总功能 | 已完成 | 进行中 | 未开始 | 完成率 |
|------|--------|--------|--------|--------|--------|
| 用户认证 | 4 | 2 | 1 | 1 | 50% |
| 学生端 | 28 | 18 | 5 | 5 | 64% |
| 企业端 | 18 | 12 | 4 | 2 | 67% |
| 学院端 | 16 | 10 | 4 | 2 | 63% |
| 招就处 | 26 | 16 | 6 | 4 | 62% |
| AI功能 | 10 | 4 | 3 | 3 | 40% |
| **总计** | **102** | **62** | **23** | **17** | **61%** |

---

> 注: 本清单基于代码静态分析生成，实际开发中可能存在遗漏或变更。建议开发前先验证相关模块的实际状态。
