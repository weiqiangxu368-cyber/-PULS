# 高校就业服务小程序 - API 接口文档

> 版本：v1.0.0
> 更新时间：2024-04-11
> Base URL：`/api`

---

## 一、接口规范

### 1.1 通用请求头
```
Content-Type: application/json
Authorization: Bearer {token}
```

### 1.2 通用响应格式
```json
{
  "code": 200,       // 状态码：200成功，400参数错误，401未授权，500服务器错误
  "message": "success",  // 消息
  "data": {}         // 数据
}
```

### 1.3 分页响应格式
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "list": [],          // 数据列表
    "total": 100,        // 总数
    "page": 1,           // 当前页
    "pageSize": 10,      // 每页条数
    "totalPages": 10     // 总页数
  }
}
```

---

## 二、认证模块 (Auth)

### 2.1 微信登录
```
POST /api/auth/wx-login
```
**请求参数：**
```json
{
  "code": "string",      // 微信授权code
  "encryptedData": "string",   // 加密数据（可选）
  "iv": "string"        // 加密向量（可选）
}
```
**响应：**
```json
{
  "code": 200,
  "data": {
    "token": "string",
    "userInfo": {
      "id": 1,
      "openid": "string",
      "role": "student|enterprise|admin",
      "nickname": "string",
      "avatar": "string",
      "phone": "string"
    }
  }
}
```

### 2.2 账号密码登录
```
POST /api/auth/login
```
**请求参数：**
```json
{
  "account": "string",    // 账号
  "password": "string",   // 密码
  "role": "string"        // 角色：student/enterprise/admin/education/college
}
```

### 2.3 获取当前用户
```
GET /api/auth/me
```
**响应：**
```json
{
  "code": 200,
  "data": {
    "id": 1,
    "openid": "string",
    "role": "student",
    "nickname": "string",
    "avatar": "string",
    "phone": "string",
    "status": "active",
    "createdAt": "2024-01-01T00:00:00Z"
  }
}
```

### 2.4 更新用户信息
```
PUT /api/auth/profile
```
**请求参数：**
```json
{
  "nickname": "string",
  "avatar": "string"
}
```

---

## 三、学生端接口 (Student)

### 3.1 岗位管理

#### 获取岗位列表
```
GET /api/student/jobs
```
**Query参数：**
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| page | number | 否 | 页码，默认1 |
| pageSize | number | 否 | 每页条数，默认10 |
| keyword | string | 否 | 关键词搜索 |
| type | string | 否 | 岗位类型 |
| salary | string | 否 | 薪资范围 |
| education | string | 否 | 学历要求 |
| experience | string | 否 | 工作经验 |
| sortBy | string | 否 | 排序：salary/time/distance |

**响应：**
```json
{
  "code": 200,
  "data": {
    "list": [
      {
        "id": 1,
        "title": "前端开发工程师",
        "companyName": "腾讯科技",
        "companyLogo": "https://...",
        "salaryMin": 15000,
        "salaryMax": 25000,
        "workPlace": "深圳",
        "educationRequired": "本科",
        "experienceRequired": "1-3年",
        "recruitmentCount": 5,
        "publishTime": "2024-01-15",
        "isCollected": false,
        "isApplied": false
      }
    ],
    "total": 100,
    "page": 1,
    "pageSize": 10,
    "totalPages": 10
  }
}
```

#### 获取岗位详情
```
GET /api/student/jobs/:id
```
**响应：**
```json
{
  "code": 200,
  "data": {
    "id": 1,
    "title": "前端开发工程师",
    "companyId": 1,
    "companyName": "腾讯科技",
    "companyLogo": "https://...",
    "companyScale": "10000人以上",
    "companyIndustry": "互联网",
    "category": "技术",
    "jobType": "全职",
    "salaryMin": 15000,
    "salaryMax": 25000,
    "salaryType": "monthly",
    "workPlace": "深圳",
    "province": "广东",
    "city": "深圳",
    "experienceRequired": "1-3年",
    "educationRequired": "本科",
    "recruitmentCount": 5,
    "description": "职位描述...",
    "requirements": "任职要求...",
    "benefits": "福利待遇...",
    "deadline": "2024-03-01",
    "publishTime": "2024-01-15",
    "viewCount": 1200,
    "applyCount": 45,
    "isCollected": false,
    "isApplied": false
  }
}
```

### 3.2 简历管理

#### 获取简历列表
```
GET /api/student/resumes
```
**响应：**
```json
{
  "code": 200,
  "data": [
    {
      "id": 1,
      "title": "我的简历",
      "summary": "个人简介...",
      "isDefault": true,
      "createdAt": "2024-01-01",
      "updatedAt": "2024-01-15"
    }
  ]
}
```

#### 获取默认简历
```
GET /api/student/resumes/default
```

#### 获取简历详情
```
GET /api/student/resumes/:id
```
**响应：**
```json
{
  "code": 200,
  "data": {
    "id": 1,
    "title": "前端开发简历",
    "summary": "3年前端开发经验...",
    "education": [
      {
        "school": "清华大学",
        "major": "计算机科学与技术",
        "degree": "本科",
        "startDate": "2016-09",
        "endDate": "2020-06"
      }
    ],
    "workExperience": [
      {
        "company": "字节跳动",
        "position": "前端开发工程师",
        "startDate": "2020-07",
        "endDate": "2023-06",
        "description": "负责抖音前端开发..."
      }
    ],
    "projectExperience": [],
    "skills": "Vue, React, TypeScript, Node.js",
    "certificates": "英语六级",
    "honors": "校级一等奖学金",
    "isDefault": true,
    "fileUrl": "https://...",
    "fileName": "resume.pdf"
  }
}
```

#### 创建简历
```
POST /api/student/resumes
```
**请求参数：**
```json
{
  "title": "string",
  "summary": "string",
  "education": [],
  "workExperience": [],
  "projectExperience": [],
  "skills": "string",
  "certificates": "string",
  "honors": "string",
  "isDefault": true
}
```

#### 上传简历文件
```
POST /api/student/resumes/upload
```
**FormData：**
| 字段 | 类型 | 说明 |
|------|------|------|
| file | File | 简历文件，支持PDF/DOC/DOCX，最大10MB |

### 3.3 投递管理

#### 投递简历
```
POST /api/applications
```
**请求参数：**
```json
{
  "jobId": 1,
  "resumeId": 1,
  "coverLetter": "string"
}
```

#### 获取投递记录
```
GET /api/applications/student
```
**Query参数：**
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| page | number | 否 | 页码 |
| pageSize | number | 否 | 每页条数 |
| status | string | 否 | 状态：pending/viewed/interview/rejected/hired |

**响应：**
```json
{
  "code": 200,
  "data": {
    "list": [
      {
        "id": 1,
        "jobId": 1,
        "jobTitle": "前端开发工程师",
        "companyName": "腾讯科技",
        "companyLogo": "https://...",
        "status": "viewed",
        "applyTime": "2024-01-15 10:00",
        "coverLetter": "string"
      }
    ],
    "total": 20,
    "page": 1,
    "pageSize": 10
  }
}
```

#### 获取投递统计
```
GET /api/applications/stats
```
**响应：**
```json
{
  "code": 200,
  "data": {
    "total": 10,
    "pending": 3,
    "viewed": 2,
    "interview": 2,
    "rejected": 2,
    "hired": 1
  }
}
```

#### 获取面试日程
```
GET /api/applications/interviews
```
**Query参数：**
| 参数 | 类型 | 说明 |
|------|------|------|
| startDate | string | 开始日期 YYYY-MM-DD |
| endDate | string | 结束日期 YYYY-MM-DD |

### 3.4 招聘会管理

#### 获取招聘会列表
```
GET /api/student/jobfairs
```
**Query参数：**
| 参数 | 类型 | 说明 |
|------|------|------|
| page | number | 页码 |
| pageSize | number | 每页条数 |
| status | string | 状态：upcoming/ongoing/ended |
| universityId | number | 学校ID |

**响应：**
```json
{
  "code": 200,
  "data": {
    "list": [
      {
        "id": 1,
        "title": "2024年春季校园招聘会",
        "jobfairType": "comprehensive",
        "eventType": "offline",
        "startTime": "2024-03-15 09:00",
        "endTime": "2024-03-15 17:00",
        "location": "大学生活动中心",
        "organizer": "招生就业处",
        "status": "upcoming",
        "coverImage": "https://...",
        "expectedCompanies": 100,
        "registeredCompanies": 45,
        "isReserved": false,
        "reservationStatus": null
      }
    ],
    "total": 20,
    "page": 1,
    "pageSize": 10
  }
}
```

#### 获取招聘会详情
```
GET /api/student/jobfairs/:id
```

#### 检查预约状态
```
GET /api/student/jobfairs/:id/reservation
```
**响应：**
```json
{
  "code": 200,
  "data": {
    "reserved": true,
    "status": "confirmed",
    "boothNo": "A01",
    "reserveTime": "2024-03-01 10:00"
  }
}
```

#### 预约招聘会
```
POST /api/student/jobfairs/:id/reserve
```
**请求参数：**
```json
{
  "companyId": 1
}
```

#### 取消预约
```
POST /api/student/jobfairs/:id/cancel
```

#### 签到
```
POST /api/student/jobfairs/:id/checkin
```

#### 获取我的预约列表
```
GET /api/student/jobfairs/my/reservations
```

### 3.5 就业协议

#### 获取协议列表
```
GET /api/student/agreements
```
**Query参数：**
| 参数 | 类型 | 说明 |
|------|------|------|
| page | number | 页码 |
| pageSize | number | 每页条数 |
| status | string | 状态 |

**协议状态流转：**
- `draft`: 草稿
- `pending_company`: 待企业签署
- `signed`: 已签署
- `rejected`: 已拒绝
- `cancelled`: 已取消

#### 获取协议详情
```
GET /api/student/agreements/:id
```

#### 创建协议
```
POST /api/student/agreements
```
**请求参数：**
```json
{
  "companyId": 1,
  "jobId": 1,
  "position": "string",
  "salaryMin": 10000,
  "salaryMax": 15000,
  "salaryType": "monthly",
  "workPlace": "string",
  "startDate": "2024-07-01",
  "endDate": "2025-07-01"
}
```

#### 签署协议
```
POST /api/student/agreements/:id/sign
```

#### 取消协议
```
DELETE /api/student/agreements/:id
```

#### 获取待签署列表
```
GET /api/student/agreements/pending/list
```

#### 获取协议统计
```
GET /api/student/agreements/stats/overview
```

---

## 四、企业端接口 (Enterprise)

### 4.1 岗位管理

#### 获取岗位列表
```
GET /api/enterprise/jobs
```
**Query参数：**
| 参数 | 类型 | 说明 |
|------|------|------|
| page | number | 页码 |
| pageSize | number | 每页条数 |
| status | string | 状态：draft/pending/approved/online/offline |
| keyword | string | 关键词 |

#### 获取岗位统计
```
GET /api/enterprise/jobs/stats
```
**响应：**
```json
{
  "code": 200,
  "data": {
    "total": 10,
    "draft": 2,
    "pending": 1,
    "online": 6,
    "offline": 1,
    "totalViews": 5000,
    "totalApplications": 120
  }
}
```

#### 获取岗位详情
```
GET /api/enterprise/jobs/:id
```

#### 创建岗位
```
POST /api/enterprise/jobs
```
**请求参数：**
```json
{
  "title": "前端开发工程师",
  "category": "技术",
  "jobType": "全职",
  "salaryMin": 15000,
  "salaryMax": 25000,
  "salaryType": "monthly",
  "workPlace": "深圳",
  "province": "广东",
  "city": "深圳",
  "experienceRequired": "1-3年",
  "educationRequired": "本科",
  "recruitmentCount": 5,
  "description": "职位描述...",
  "requirements": "任职要求...",
  "benefits": "福利待遇...",
  "deadline": "2024-03-01"
}
```

#### 更新岗位
```
PUT /api/enterprise/jobs/:id
```

#### 提交审核
```
POST /api/enterprise/jobs/:id/submit
```

#### 上线岗位
```
POST /api/enterprise/jobs/:id/online
```

#### 下线岗位
```
POST /api/enterprise/jobs/:id/offline
```

#### 删除岗位
```
DELETE /api/enterprise/jobs/:id
```

### 4.2 简历管理

#### 获取收到的简历
```
GET /api/applications/company
```
**Query参数：**
| 参数 | 类型 | 说明 |
|------|------|------|
| page | number | 页码 |
| pageSize | number | 每页条数 |
| status | string | 状态 |
| jobId | number | 岗位ID |

**响应：**
```json
{
  "code": 200,
  "data": {
    "list": [
      {
        "id": 1,
        "studentId": 1,
        "studentName": "张三",
        "studentAvatar": "https://...",
        "school": "清华大学",
        "major": "计算机",
        "degree": "本科",
        "jobId": 1,
        "jobTitle": "前端开发工程师",
        "resumeId": 1,
        "resumeTitle": "前端开发简历",
        "status": "pending",
        "applyTime": "2024-01-15 10:00",
        "coverLetter": "string"
      }
    ],
    "total": 50,
    "page": 1,
    "pageSize": 10
  }
}
```

#### 获取简历详情
```
GET /api/enterprise/resumes/:id
```

#### 标记为录用
```
POST /api/enterprise/resumes/:id/pass
```

#### 标记为不合适
```
POST /api/enterprise/resumes/:id/reject
```

### 4.3 面试管理

#### 获取面试列表
```
GET /api/enterprise/interviews
```
**Query参数：**
| 参数 | 类型 | 说明 |
|------|------|------|
| status | string | 状态：pending/confirmed/confirmed_by_student/rejected/completed |

#### 发起面试
```
POST /api/enterprise/interviews
```
**请求参数：**
```json
{
  "applicationId": 1,
  "interviewTime": "2024-01-20 14:00",
  "interviewType": "offline|online|phone",
  "location": "string",
  "meetingUrl": "string",
  "remark": "string"
}
```

#### 取消面试
```
DELETE /api/enterprise/interviews/:id
```

### 4.4 招聘会

#### 获取可报名招聘会
```
GET /api/enterprise/jobfairs
```
**Query参数：**
| 参数 | 类型 | 说明 |
|------|------|------|
| status | string | 状态 |
| jobfairType | string | 类型 |
| keyword | string | 关键词 |
| page | number | 页码 |
| pageSize | number | 每页条数 |

#### 获取招聘会详情
```
GET /api/enterprise/jobfairs/:id
```

#### 报名参会
```
POST /api/enterprise/jobfairs/:id/register
```
**请求参数：**
```json
{
  "boothCount": 1,
  "contactPerson": "string",
  "contactPhone": "13800138000",
  "contactEmail": "string",
  "jobIds": [1, 2],
  "remark": "string"
}
```

#### 取消报名
```
POST /api/enterprise/jobfairs/:id/cancel
```

#### 获取我的报名记录
```
GET /api/enterprise/jobfairs/my/registrations
```
**Query参数：**
| 参数 | 类型 | 说明 |
|------|------|------|
| status | string | 状态 |
| page | number | 页码 |
| pageSize | number | 每页条数 |

#### 获取报名详情
```
GET /api/enterprise/jobfairs/registrations/:id
```

---

## 五、招就处端接口 (Admin)

### 5.1 企业审核

#### 获取企业列表
```
GET /api/admin/enterprises
```
**Query参数：**
| 参数 | 类型 | 说明 |
|------|------|------|
| page | number | 页码 |
| pageSize | number | 每页条数 |
| status | string | 状态：pending/approved/rejected |
| keyword | string | 关键词 |

#### 获取企业统计
```
GET /api/admin/enterprises/statistics
```

#### 获取待审核数量
```
GET /api/admin/enterprises/pending-count
```

#### 获取企业详情
```
GET /api/admin/enterprises/:id
```

#### 审核企业
```
POST /api/admin/enterprises/:id/audit
```
**请求参数：**
```json
{
  "approve": true,
  "reason": "string"
}
```

#### 更新企业状态
```
POST /api/admin/enterprises/:id/status
```
**请求参数：**
```json
{
  "status": "active|suspended",
  "reason": "string"
}
```

#### 批量审核
```
POST /api/admin/enterprises/batch-audit
```
**请求参数：**
```json
{
  "ids": [1, 2, 3],
  "approve": true,
  "reason": "string"
}
```

### 5.2 岗位审核

#### 获取岗位列表
```
GET /api/admin/jobs
```

#### 审核岗位
```
POST /api/admin/jobs/:id/audit
```

### 5.3 招聘会管理

#### 获取招聘会列表
```
GET /api/admin/jobfairs
```
**Query参数：**
| 参数 | 类型 | 说明 |
|------|------|------|
| page | number | 页码 |
| pageSize | number | 每页条数 |
| keyword | string | 关键词 |
| status | string | 状态 |
| collegeId | number | 学院ID |
| startDate | string | 开始日期 |
| endDate | string | 结束日期 |

#### 获取招聘会统计
```
GET /api/admin/jobfairs/statistics
```

#### 创建招聘会
```
POST /api/admin/jobfairs
```
**请求参数：**
```json
{
  "title": "2024年春季校园招聘会",
  "description": "string",
  "jobfairType": "comprehensive",
  "eventType": "offline",
  "organizer": "招生就业处",
  "coOrganizer": "string",
  "startTime": "2024-03-15 09:00",
  "endTime": "2024-03-15 17:00",
  "location": "大学生活动中心",
  "onlineUrl": "string",
  "targetAudience": "string",
  "expectedCompanies": 100,
  "expectedJobs": 500,
  "maxBooths": 100,
  "maxCompanies": 50,
  "maxStudents": 500,
  "registrationStartTime": "2024-02-01",
  "registrationEndTime": "2024-03-10",
  "requireAudit": true,
  "openToPublic": false,
  "contactPerson": "string",
  "contactPhone": "string",
  "coverImage": "string"
}
```

#### 上传封面图片
```
POST /api/admin/jobfairs/upload-cover
```
**FormData：**
| 字段 | 类型 | 说明 |
|------|------|------|
| file | File | 图片文件 |

#### 更新招聘会
```
POST /api/admin/jobfairs/:id
```

#### 发布招聘会
```
POST /api/admin/jobfairs/:id/publish
```

#### 获取待审核数量
```
GET /api/admin/jobfairs/pending-count
```

#### 获取近期招聘会
```
GET /api/admin/jobfairs/upcoming
```

#### 获取招聘会详情
```
GET /api/admin/jobfairs/:id
```

#### 审核招聘会
```
POST /api/admin/jobfairs/:id/audit
```

### 5.4 统计分析

#### 获取统计数据
```
GET /api/admin/statistics
```

#### 获取就业率统计
```
GET /api/admin/statistics/employment-rate
```

#### 获取企业统计
```
GET /api/admin/statistics/enterprise
```

#### 获取薪资统计
```
GET /api/admin/statistics/salary
```

---

## 六、消息模块 (Message)

### 6.1 会话管理

#### 获取会话列表
```
GET /api/conversations
```

#### 创建会话
```
POST /api/conversations
```

#### 获取会话详情
```
GET /api/conversations/:id
```

### 6.2 消息管理

#### 获取消息历史
```
GET /api/conversations/:id/messages
```
**Query参数：**
| 参数 | 类型 | 说明 |
|------|------|------|
| cursor | string | 游标，用于分页 |
| limit | number | 每页条数，默认20 |

#### 发送消息
```
POST /api/conversations/:id/messages
```
**请求参数：**
```json
{
  "content": "string",
  "type": "text|image|file"
}
```

#### 上传图片
```
POST /api/conversations/:id/messages/upload
```
**FormData：**
| 字段 | 类型 | 说明 |
|------|------|------|
| file | File | 图片文件 |

#### 标记已读
```
POST /api/conversations/:id/messages/read
```
**请求参数：**
```json
{
  "message_id": 1
}
```

---

## 七、AI 接口

### 7.1 AI 对话
```
POST /api/ai/chat
```
**请求参数：**
```json
{
  "message": "string",
  "conversationId": "string",
  "context": {}
}
```

### 7.2 AI 简历优化
```
POST /api/ai/resume-optimize
```
**请求参数：**
```json
{
  "resumeId": 1,
  "targetPosition": "string"
}
```

### 7.3 AI 面试模拟
```
POST /api/ai/interview-simulate
```

---

## 八、数据字典

### 8.1 用户角色
| 值 | 说明 |
|----|------|
| student | 学生 |
| enterprise | 企业 |
| admin | 管理员 |
| education | 教育局 |
| college | 学院辅导员 |

### 8.2 岗位状态
| 值 | 说明 |
|----|------|
| draft | 草稿 |
| pending | 待审核 |
| approved | 审核通过 |
| online | 已上线 |
| offline | 已下线 |
| rejected | 审核拒绝 |

### 8.3 投递状态
| 值 | 说明 |
|----|------|
| pending | 待处理 |
| viewed | 已查看 |
| interview | 面试邀请 |
| rejected | 不合适 |
| hired | 已录用 |

### 8.4 招聘会类型
| 值 | 说明 |
|----|------|
| comprehensive | 综合双选会 |
| industry | 行业专场 |
| college | 学院专场 |
| enterprise | 企业专场 |
| internship | 实习专场 |
| grassroots | 基层项目 |
| online | 线上招聘 |

### 8.5 招聘会状态
| 值 | 说明 |
|----|------|
| upcoming | 即将开始 |
| ongoing | 进行中 |
| ended | 已结束 |
| cancelled | 已取消 |

### 8.6 协议状态
| 值 | 说明 |
|----|------|
| draft | 草稿 |
| pending_company | 待企业签署 |
| pending_college | 待学院审核 |
| pending_admin | 待招就处审核 |
| signed | 已签署 |
| rejected | 已拒绝 |
| cancelled | 已取消 |

---

## 九、错误码说明

| 错误码 | 说明 |
|--------|------|
| 200 | 成功 |
| 400 | 参数错误 |
| 401 | 未授权/登录过期 |
| 403 | 权限不足 |
| 404 | 资源不存在 |
| 500 | 服务器错误 |

---

## 十、Trae CN Solo Coder 提示词

### 请求封装示例
```
请帮我封装微信小程序的请求工具函数。

要求：
1. 文件路径：utils/request.js
2. 支持 GET/POST/PUT/DELETE 方法
3. 自动携带登录态 token
4. 统一错误处理
5. 返回 Promise 方便 async/await

示例请求调用：
// 获取岗位列表
const res = await request.get('/student/jobs', { page: 1, pageSize: 10 })
// 投递简历
const res = await request.post('/applications', { jobId: 1, resumeId: 1 })
```

### 页面请求示例
```
请帮我开发学生端岗位列表页面。

要求：
1. 页面路径：pages/student/job-list/index
2. 调用 GET /api/student/jobs 获取列表
3. 调用 POST /api/student/jobs/:id/collect 收藏岗位
4. 调用 POST /api/applications 投递简历
5. 样式简洁，符合小程序规范
```
