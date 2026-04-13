# 高校招就处小程序 - 数据库表结构设计

## 设计原则

1. **统一用户体系**：以微信 `openid` 为唯一标识，一个 openid 对应一个用户
2. **角色分离**：用户表存储基础信息，角色信息存储在对应的角色表中
3. **软删除**：重要数据使用 `deleted_at` 字段标记删除，不物理删除
4. **时间戳**：所有表包含 `created_at` 和 `updated_at` 字段
5. **索引优化**：外键字段、查询频繁字段建立索引

---

## 一、用户表 (users)

**表名**：`users`  
**用途**：统一用户体系，存储所有用户基础信息

| 字段名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | BIGINT | 是 | 主键，自增 |
| openid | VARCHAR(64) | 是 | 微信 openid，唯一标识，建立唯一索引 |
| unionid | VARCHAR(64) | 否 | 微信 unionid，用于多应用联合 |
| role | ENUM | 是 | 角色：student / enterprise / college / admin |
| phone | VARCHAR(20) | 否 | 手机号 |
| nickname | VARCHAR(100) | 否 | 昵称 |
| avatar | VARCHAR(500) | 否 | 头像 URL |
| status | ENUM | 是 | 状态：active / inactive / banned，默认 active |
| last_login_at | TIMESTAMP | 否 | 最后登录时间 |
| last_login_ip | VARCHAR(50) | 否 | 最后登录 IP |
| created_at | TIMESTAMP | 是 | 创建时间，默认当前时间 |
| updated_at | TIMESTAMP | 是 | 更新时间，自动更新 |
| deleted_at | TIMESTAMP | 否 | 软删除时间 |

**索引**：
- PRIMARY KEY (id)
- UNIQUE INDEX idx_openid (openid)
- INDEX idx_role (role)
- INDEX idx_status (status)

---

## 二、学生信息表 (students)

**表名**：`students`  
**用途**：存储学生详细信息

| 字段名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | BIGINT | 是 | 主键，自增 |
| user_id | BIGINT | 是 | 关联用户表 id，外键 |
| name | VARCHAR(50) | 是 | 姓名 |
| student_no | VARCHAR(50) | 是 | 学号，唯一 |
| gender | ENUM | 是 | 性别：male / female |
| birth_date | DATE | 否 | 出生日期 |
| college_id | BIGINT | 是 | 所属学院 id，外键 |
| major | VARCHAR(100) | 是 | 专业 |
| grade | VARCHAR(20) | 是 | 年级，如：2020级 |
| class_name | VARCHAR(50) | 否 | 班级 |
| education_level | ENUM | 是 | 学历层次：bachelor / master / doctor |
| graduation_year | INT | 是 | 毕业年份，如：2024 |
| email | VARCHAR(100) | 否 | 邮箱 |
| id_card | VARCHAR(20) | 否 | 身份证号，加密存储 |
| political_status | VARCHAR(20) | 否 | 政治面貌：党员/团员/群众 |
| native_place | VARCHAR(100) | 否 | 籍贯 |
| employment_status | ENUM | 是 | 就业状态：unemployed / employed / postgraduate / abroad |
| company_name | VARCHAR(200) | 否 | 就业单位名称 |
| created_at | TIMESTAMP | 是 | 创建时间 |
| updated_at | TIMESTAMP | 是 | 更新时间 |

**索引**：
- PRIMARY KEY (id)
- UNIQUE INDEX idx_student_no (student_no)
- INDEX idx_user_id (user_id)
- INDEX idx_college_id (college_id)
- INDEX idx_graduation_year (graduation_year)
- INDEX idx_employment_status (employment_status)

---

## 三、企业信息表 (companies)

**表名**：`companies`  
**用途**：存储企业详细信息

| 字段名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | BIGINT | 是 | 主键，自增 |
| user_id | BIGINT | 是 | 关联用户表 id，外键 |
| company_name | VARCHAR(200) | 是 | 公司名称 |
| credit_code | VARCHAR(50) | 是 | 统一社会信用代码，唯一 |
| company_type | ENUM | 是 | 企业类型：state_owned / private / foreign / joint_venture |
| industry | VARCHAR(100) | 是 | 行业，如：互联网、金融、制造业 |
| scale | ENUM | 是 | 规模：0-50 / 50-150 / 150-500 / 500-1000 / 1000+ |
| address | VARCHAR(500) | 是 | 公司地址 |
| province | VARCHAR(50) | 是 | 省份 |
| city | VARCHAR(50) | 是 | 城市 |
| description | TEXT | 否 | 公司简介 |
| logo | VARCHAR(500) | 否 | 企业 Logo URL |
| website | VARCHAR(200) | 否 | 官网地址 |
| contact_person | VARCHAR(50) | 是 | 联系人姓名 |
| contact_phone | VARCHAR(20) | 是 | 联系电话 |
| contact_email | VARCHAR(100) | 否 | 联系邮箱 |
| business_license | VARCHAR(500) | 是 | 营业执照图片 URL |
| qualification_status | ENUM | 是 | 资质审核状态：pending / approved / rejected |
| qualification_remark | TEXT | 否 | 审核备注 |
| verified_at | TIMESTAMP | 否 | 审核通过时间 |
| created_at | TIMESTAMP | 是 | 创建时间 |
| updated_at | TIMESTAMP | 是 | 更新时间 |
| deleted_at | TIMESTAMP | 否 | 软删除时间 |

**索引**：
- PRIMARY KEY (id)
- UNIQUE INDEX idx_credit_code (credit_code)
- INDEX idx_user_id (user_id)
- INDEX idx_qualification_status (qualification_status)
- INDEX idx_industry (industry)
- INDEX idx_city (city)

---

## 四、学院表 (colleges)

**表名**：`colleges`  
**用途**：存储二级学院信息

| 字段名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | BIGINT | 是 | 主键，自增 |
| user_id | BIGINT | 是 | 关联用户表 id，外键 |
| college_name | VARCHAR(100) | 是 | 学院名称 |
| college_code | VARCHAR(50) | 是 | 学院代码，唯一 |
| contact_person | VARCHAR(50) | 是 | 负责人姓名 |
| contact_phone | VARCHAR(20) | 是 | 负责人电话 |
| contact_email | VARCHAR(100) | 否 | 负责人邮箱 |
| address | VARCHAR(500) | 否 | 学院地址 |
| description | TEXT | 否 | 学院简介 |
| student_count | INT | 否 | 学生总数（冗余字段，用于统计） |
| created_at | TIMESTAMP | 是 | 创建时间 |
| updated_at | TIMESTAMP | 是 | 更新时间 |

**索引**：
- PRIMARY KEY (id)
- UNIQUE INDEX idx_college_code (college_code)
- INDEX idx_user_id (user_id)

---

## 五、岗位表 (jobs)

**表名**：`jobs`  
**用途**：存储企业发布的招聘岗位信息

| 字段名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | BIGINT | 是 | 主键，自增 |
| company_id | BIGINT | 是 | 发布企业 id，外键 |
| title | VARCHAR(200) | 是 | 岗位名称 |
| job_type | ENUM | 是 | 岗位类型：full_time / part_time / intern |
| category | VARCHAR(100) | 是 | 岗位类别，如：技术、产品、运营 |
| salary_min | INT | 否 | 薪资下限（元/月） |
| salary_max | INT | 否 | 薪资上限（元/月） |
| salary_type | ENUM | 是 | 薪资类型：monthly / yearly / negotiable |
| work_place | VARCHAR(500) | 是 | 工作地点 |
| province | VARCHAR(50) | 是 | 省份 |
| city | VARCHAR(50) | 是 | 城市 |
| experience_required | VARCHAR(50) | 否 | 经验要求，如：不限、1-3年 |
| education_required | VARCHAR(50) | 是 | 学历要求，如：本科、硕士 |
| recruitment_count | INT | 是 | 招聘人数 |
| description | TEXT | 是 | 岗位描述 |
| requirements | TEXT | 否 | 任职要求 |
| benefits | TEXT | 否 | 福利待遇 |
| status | ENUM | 是 | 状态：draft / pending / active / closed / rejected |
| view_count | INT | 是 | 浏览次数，默认 0 |
| apply_count | INT | 是 | 投递次数，默认 0 |
| published_at | TIMESTAMP | 否 | 发布时间 |
| deadline | DATE | 否 | 截止日期 |
| created_at | TIMESTAMP | 是 | 创建时间 |
| updated_at | TIMESTAMP | 是 | 更新时间 |
| deleted_at | TIMESTAMP | 否 | 软删除时间 |

**索引**：
- PRIMARY KEY (id)
- INDEX idx_company_id (company_id)
- INDEX idx_status (status)
- INDEX idx_category (category)
- INDEX idx_city (city)
- INDEX idx_published_at (published_at)
- INDEX idx_job_type (job_type)

---

## 六、简历表 (resumes)

**表名**：`resumes`  
**用途**：存储学生简历信息

| 字段名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | BIGINT | 是 | 主键，自增 |
| student_id | BIGINT | 是 | 学生 id，外键 |
| title | VARCHAR(100) | 是 | 简历标题 |
| is_default | BOOLEAN | 是 | 是否默认简历，默认 false |
| summary | TEXT | 否 | 个人简介 |
| education | JSON | 否 | 教育经历，JSON 数组 |
| work_experience | JSON | 否 | 工作经历，JSON 数组 |
| project_experience | JSON | 否 | 项目经历，JSON 数组 |
| skills | TEXT | 否 | 技能特长 |
| certificates | TEXT | 否 | 证书资质 |
| honors | TEXT | 否 | 获奖情况 |
| internships | JSON | 否 | 实习经历，JSON 数组 |
| file_url | VARCHAR(500) | 否 | 简历文件 URL（PDF/Word） |
| ai_score | INT | 否 | AI 简历评分（0-100） |
| ai_suggestions | TEXT | 否 | AI 优化建议 |
| created_at | TIMESTAMP | 是 | 创建时间 |
| updated_at | TIMESTAMP | 是 | 更新时间 |
| deleted_at | TIMESTAMP | 否 | 软删除时间 |

**索引**：
- PRIMARY KEY (id)
- INDEX idx_student_id (student_id)
- INDEX idx_is_default (is_default)

---

## 七、投递记录表 (applications)

**表名**：`applications`  
**用途**：存储学生投递记录

| 字段名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | BIGINT | 是 | 主键，自增 |
| student_id | BIGINT | 是 | 学生 id，外键 |
| job_id | BIGINT | 是 | 岗位 id，外键 |
| company_id | BIGINT | 是 | 企业 id，外键 |
| resume_id | BIGINT | 是 | 简历 id，外键 |
| status | ENUM | 是 | 状态：pending / viewed / interview / rejected / hired |
| interview_time | TIMESTAMP | 否 | 面试时间 |
| interview_place | VARCHAR(500) | 否 | 面试地点 |
| interview_note | TEXT | 否 | 面试备注 |
| reject_reason | TEXT | 否 | 拒绝原因 |
| viewed_at | TIMESTAMP | 否 | 查看时间 |
| created_at | TIMESTAMP | 是 | 创建时间（投递时间） |
| updated_at | TIMESTAMP | 是 | 更新时间 |

**索引**：
- PRIMARY KEY (id)
- UNIQUE INDEX idx_student_job (student_id, job_id)
- INDEX idx_student_id (student_id)
- INDEX idx_job_id (job_id)
- INDEX idx_company_id (company_id)
- INDEX idx_status (status)
- INDEX idx_created_at (created_at)

---

## 八、招聘会表 (job_fairs)

**表名**：`job_fairs`  
**用途**：存储招聘会信息

| 字段名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | BIGINT | 是 | 主键，自增 |
| title | VARCHAR(200) | 是 | 招聘会名称 |
| fair_type | ENUM | 是 | 类型：online / offline |
| organizer_type | ENUM | 是 | 组织方：college / admin |
| organizer_id | BIGINT | 是 | 组织方 id（学院 id 或招就处 id） |
| description | TEXT | 否 | 招聘会描述 |
| start_time | TIMESTAMP | 是 | 开始时间 |
| end_time | TIMESTAMP | 是 | 结束时间 |
| location | VARCHAR(500) | 否 | 举办地点 |
| province | VARCHAR(50) | 是 | 省份 |
| city | VARCHAR(50) | 是 | 城市 |
| status | ENUM | 是 | 状态：draft / pending / approved / rejected / ongoing / finished |
| company_count | INT | 否 | 参会企业数量 |
| student_count | INT | 否 | 报名学生数量 |
| cover_image | VARCHAR(500) | 否 | 封面图片 URL |
| approval_note | TEXT | 否 | 审批备注 |
| approved_at | TIMESTAMP | 否 | 审批通过时间 |
| created_at | TIMESTAMP | 是 | 创建时间 |
| updated_at | TIMESTAMP | 是 | 更新时间 |
| deleted_at | TIMESTAMP | 否 | 软删除时间 |

**索引**：
- PRIMARY KEY (id)
- INDEX idx_organizer (organizer_type, organizer_id)
- INDEX idx_status (status)
- INDEX idx_start_time (start_time)
- INDEX idx_city (city)

---

## 九、招聘会企业报名表 (job_fair_companies)

**表名**：`job_fair_companies`  
**用途**：存储企业参加招聘会的报名记录

| 字段名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | BIGINT | 是 | 主键，自增 |
| job_fair_id | BIGINT | 是 | 招聘会 id，外键 |
| company_id | BIGINT | 是 | 企业 id，外键 |
| booth_no | VARCHAR(50) | 否 | 展位号 |
| status | ENUM | 是 | 状态：pending / approved / rejected |
| jobs | TEXT | 否 | 提供岗位 id 列表，逗号分隔 |
| contact_person | VARCHAR(50) | 是 | 联系人 |
| contact_phone | VARCHAR(20) | 是 | 联系电话 |
| remark | TEXT | 否 | 备注 |
| created_at | TIMESTAMP | 是 | 创建时间（报名时间） |
| updated_at | TIMESTAMP | 是 | 更新时间 |

**索引**：
- PRIMARY KEY (id)
- UNIQUE INDEX idx_fair_company (job_fair_id, company_id)
- INDEX idx_job_fair_id (job_fair_id)
- INDEX idx_company_id (company_id)
- INDEX idx_status (status)

---

## 十、招聘会学生报名表 (job_fair_students)

**表名**：`job_fair_students`  
**用途**：存储学生参加招聘会的报名记录

| 字段名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | BIGINT | 是 | 主键，自增 |
| job_fair_id | BIGINT | 是 | 招聘会 id，外键 |
| student_id | BIGINT | 是 | 学生 id，外键 |
| status | ENUM | 是 | 状态：registered / attended |
| check_in_time | TIMESTAMP | 否 | 签到时间 |
| created_at | TIMESTAMP | 是 | 创建时间（报名时间） |
| updated_at | TIMESTAMP | 是 | 更新时间 |

**索引**：
- PRIMARY KEY (id)
- UNIQUE INDEX idx_fair_student (job_fair_id, student_id)
- INDEX idx_job_fair_id (job_fair_id)
- INDEX idx_student_id (student_id)

---

## 十一、审核记录表 (audit_logs)

**表名**：`audit_logs`  
**用途**：记录所有审核操作

| 字段名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | BIGINT | 是 | 主键，自增 |
| auditor_id | BIGINT | 是 | 审核人用户 id，外键 |
| target_type | ENUM | 是 | 审核对象类型：company / job_fair / job |
| target_id | BIGINT | 是 | 审核对象 id |
| action | ENUM | 是 | 操作：approve / reject |
| reason | TEXT | 否 | 审核意见/拒绝原因 |
| created_at | TIMESTAMP | 是 | 创建时间 |

**索引**：
- PRIMARY KEY (id)
- INDEX idx_auditor_id (auditor_id)
- INDEX idx_target (target_type, target_id)
- INDEX idx_created_at (created_at)

---

## 十二、AI 交互记录表 (ai_interactions)

**表名**：`ai_interactions`  
**用途**：记录用户与 AI 的交互记录

| 字段名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | BIGINT | 是 | 主键，自增 |
| user_id | BIGINT | 是 | 用户 id，外键 |
| interaction_type | ENUM | 是 | 交互类型：job_match / resume_optimize / resume_diagnose / mock_interview / resume_create / jd_generate / interview_question |
| input_content | TEXT | 是 | 输入内容 |
| output_content | TEXT | 是 | AI 输出内容 |
| tokens_used | INT | 否 | 消耗 token 数量 |
| model | VARCHAR(50) | 否 | 使用的模型 |
| feedback | ENUM | 否 | 用户反馈：like / dislike |
| created_at | TIMESTAMP | 是 | 创建时间 |

**索引**：
- PRIMARY KEY (id)
- INDEX idx_user_id (user_id)
- INDEX idx_interaction_type (interaction_type)
- INDEX idx_created_at (created_at)

---

## 十三、统计数据表 (statistics)

**表名**：`statistics`  
**用途**：存储各维度统计数据，定期更新

| 字段名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | BIGINT | 是 | 主键，自增 |
| stat_type | ENUM | 是 | 统计类型：college / company / platform |
| target_id | BIGINT | 是 | 统计对象 id（学院 id / 企业 id / 0 表示全校） |
| stat_date | DATE | 是 | 统计日期 |
| total_students | INT | 否 | 学生总数 |
| employed_students | INT | 否 | 已就业学生数 |
| unemployed_students | INT | 否 | 未就业学生数 |
| employment_rate | DECIMAL(5,2) | 否 | 就业率（百分比） |
| total_applications | INT | 否 | 投递总数 |
| total_jobs | INT | 否 | 发布岗位数 |
| active_jobs | INT | 否 | 在招岗位数 |
| total_job_fairs | INT | 否 | 招聘会数量 |
| total_views | INT | 否 | 浏览总数 |
| total_companies | INT | 否 | 企业总数 |
| approved_companies | INT | 否 | 审核通过企业数 |
| created_at | TIMESTAMP | 是 | 创建时间 |
| updated_at | TIMESTAMP | 是 | 更新时间 |

**索引**：
- PRIMARY KEY (id)
- UNIQUE INDEX idx_stat_unique (stat_type, target_id, stat_date)
- INDEX idx_stat_type (stat_type)
- INDEX idx_stat_date (stat_date)

---

## 十四、消息表 (messages)

**表名**：`messages`  
**用途**：存储系统消息、通知

| 字段名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | BIGINT | 是 | 主键，自增 |
| receiver_id | BIGINT | 是 | 接收者用户 id，外键 |
| sender_id | BIGINT | 否 | 发送者用户 id（系统消息为 null） |
| message_type | ENUM | 是 | 消息类型：system / interview / application / audit / job_fair |
| title | VARCHAR(200) | 是 | 消息标题 |
| content | TEXT | 是 | 消息内容 |
| related_type | VARCHAR(50) | 否 | 关联对象类型：job / application / job_fair / company |
| related_id | BIGINT | 否 | 关联对象 id |
| is_read | BOOLEAN | 是 | 是否已读，默认 false |
| read_at | TIMESTAMP | 否 | 阅读时间 |
| created_at | TIMESTAMP | 是 | 创建时间 |

**索引**：
- PRIMARY KEY (id)
- INDEX idx_receiver_id (receiver_id)
- INDEX idx_is_read (is_read)
- INDEX idx_message_type (message_type)
- INDEX idx_created_at (created_at)

---

## 十五、收藏表 (favorites)

**表名**：`favorites`  
**用途**：存储用户收藏记录

| 字段名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | BIGINT | 是 | 主键，自增 |
| user_id | BIGINT | 是 | 用户 id，外键 |
| target_type | ENUM | 是 | 收藏对象类型：job / company / job_fair |
| target_id | BIGINT | 是 | 收藏对象 id |
| created_at | TIMESTAMP | 是 | 创建时间 |

**索引**：
- PRIMARY KEY (id)
- UNIQUE INDEX idx_user_target (user_id, target_type, target_id)
- INDEX idx_user_id (user_id)
- INDEX idx_target (target_type, target_id)

---

## 二十四、表关系图（更新版）

```
users (用户表)
  ├─ 1:1 → students (学生信息表)
  ├─ 1:1 → companies (企业信息表)
  ├─ 1:1 → colleges (学院表)
  ├─ 1:1 → admin_users (管理员表)
  ├─ 1:N → ai_interactions (AI交互记录)
  ├─ 1:N → messages (消息)
  ├─ 1:N → favorites (收藏)
  ├─ 1:N → reports (举报)
  └─ 1:N → operation_logs (操作日志)

students (学生信息表)
  ├─ N:1 → colleges (所属学院)
  ├─ N:1 → majors (所属专业)
  ├─ 1:N → resumes (简历)
  ├─ 1:N → applications (投递记录)
  ├─ 1:N → interviews (面试记录)
  └─ 1:N → job_fair_students (招聘会报名)

companies (企业信息表)
  ├─ 1:N → jobs (发布的岗位)
  ├─ 1:N → job_fair_companies (招聘会报名)
  ├─ 1:N → interviews (面试安排)
  ├─ 1:N → audit_logs (审核记录)
  └─ 1:N → reports (被举报)

jobs (岗位表)
  ├─ N:1 → companies (所属企业)
  ├─ 1:N → applications (投递记录)
  └─ 1:N → reports (被举报)

job_fairs (招聘会表)
  ├─ 1:N → job_fair_companies (企业报名)
  └─ 1:N → job_fair_students (学生报名)

applications (投递记录表)
  ├─ N:1 → students (投递学生)
  ├─ N:1 → jobs (投递岗位)
  ├─ N:1 → resumes (使用简历)
  └─ 1:1 → interviews (面试记录)

announcements (公告表)
  └─ N:1 → users (发布者)

admin_users (管理员表)
  ├─ N:1 → users (关联用户)
  └─ 1:N → operation_logs (操作日志)
```

---

## 十六、面试记录表 (interviews)

**表名**：`interviews`
**用途**：记录企业邀请学生的面试安排及结果

| 字段名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | BIGINT | 是 | 主键，自增 |
| application_id | BIGINT | 是 | 投递记录 id，外键 |
| student_id | BIGINT | 是 | 学生 id，外键 |
| company_id | BIGINT | 是 | 企业 id，外键 |
| job_id | BIGINT | 是 | 岗位 id，外键 |
| interview_type | ENUM | 是 | 面试类型：online / offline / phone |
| interview_time | TIMESTAMP | 是 | 面试时间 |
| interview_place | VARCHAR(500) | 否 | 面试地点（线下面试必填） |
| online_link | VARCHAR(500) | 否 | 在线面试链接（线上面试必填） |
| interviewer | VARCHAR(100) | 否 | 面试官姓名 |
| contact_phone | VARCHAR(20) | 否 | 联系电话 |
| status | ENUM | 是 | 状态：pending / confirmed / completed / cancelled |
| result | ENUM | 否 | 面试结果：passed / failed / pending |
| score | INT | 否 | 面试评分（0-100） |
| feedback | TEXT | 否 | 面试反馈 |
| cancel_reason | TEXT | 否 | 取消原因 |
| remark | TEXT | 否 | 备注 |
| created_at | TIMESTAMP | 是 | 创建时间（邀请时间） |
| updated_at | TIMESTAMP | 是 | 更新时间 |

**索引**：
- PRIMARY KEY (id)
- INDEX idx_application_id (application_id)
- INDEX idx_student_id (student_id)
- INDEX idx_company_id (company_id)
- INDEX idx_job_id (job_id)
- INDEX idx_status (status)
- INDEX idx_interview_time (interview_time)

---

## 十七、公告表 (announcements)

**表名**：`announcements`
**用途**：招就处发布平台公告、就业政策、通知

| 字段名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | BIGINT | 是 | 主键，自增 |
| publisher_id | BIGINT | 是 | 发布者用户 id，外键 |
| title | VARCHAR(200) | 是 | 公告标题 |
| content | TEXT | 是 | 公告内容 |
| announcement_type | ENUM | 是 | 类型：policy / notice / activity / important |
| target_audience | ENUM | 是 | 目标受众：all / student / enterprise / college |
| cover_image | VARCHAR(500) | 否 | 封面图片 URL |
| attachments | TEXT | 否 | 附件 URL 列表，JSON 数组 |
| is_top | BOOLEAN | 是 | 是否置顶，默认 false |
| view_count | INT | 是 | 浏览次数，默认 0 |
| status | ENUM | 是 | 状态：draft / published / archived |
| published_at | TIMESTAMP | 否 | 发布时间 |
| created_at | TIMESTAMP | 是 | 创建时间 |
| updated_at | TIMESTAMP | 是 | 更新时间 |
| deleted_at | TIMESTAMP | 否 | 软删除时间 |

**索引**：
- PRIMARY KEY (id)
- INDEX idx_publisher_id (publisher_id)
- INDEX idx_announcement_type (announcement_type)
- INDEX idx_status (status)
- INDEX idx_published_at (published_at)
- INDEX idx_is_top (is_top)

---

## 十八、举报反馈表 (reports)

**表名**：`reports`
**用途**：用户举报违规岗位、企业、虚假信息

| 字段名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | BIGINT | 是 | 主键，自增 |
| reporter_id | BIGINT | 是 | 举报人用户 id，外键 |
| target_type | ENUM | 是 | 举报对象类型：job / company / resume / user |
| target_id | BIGINT | 是 | 举报对象 id |
| report_type | ENUM | 是 | 举报类型：fake / illegal / fraud / inappropriate / other |
| description | TEXT | 是 | 举报描述 |
| evidence | TEXT | 否 | 证据材料 URL 列表，JSON 数组 |
| status | ENUM | 是 | 处理状态：pending / processing / resolved / rejected |
| handler_id | BIGINT | 否 | 处理人用户 id，外键 |
| handle_result | TEXT | 否 | 处理结果说明 |
| handle_action | ENUM | 否 | 处理动作：warning / remove / ban_user / no_action |
| created_at | TIMESTAMP | 是 | 创建时间 |
| updated_at | TIMESTAMP | 是 | 更新时间 |

**索引**：
- PRIMARY KEY (id)
- INDEX idx_reporter_id (reporter_id)
- INDEX idx_target (target_type, target_id)
- INDEX idx_status (status)
- INDEX idx_handler_id (handler_id)
- INDEX idx_created_at (created_at)

---

## 十九、管理员表 (admin_users)

**表名**：`admin_users`
**用途**：招就处管理员账户及权限管理

| 字段名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | BIGINT | 是 | 主键，自增 |
| user_id | BIGINT | 是 | 关联用户表 id，外键 |
| admin_name | VARCHAR(50) | 是 | 管理员姓名 |
| admin_role | ENUM | 是 | 管理员角色：super_admin / admin / operator |
| department | VARCHAR(100) | 否 | 所属部门 |
| permissions | TEXT | 否 | 权限列表，JSON 数组 |
| is_active | BOOLEAN | 是 | 是否启用，默认 true |
| last_operation_at | TIMESTAMP | 否 | 最后操作时间 |
| created_at | TIMESTAMP | 是 | 创建时间 |
| updated_at | TIMESTAMP | 是 | 更新时间 |
| deleted_at | TIMESTAMP | 否 | 软删除时间 |

**索引**：
- PRIMARY KEY (id)
- INDEX idx_user_id (user_id)
- INDEX idx_admin_role (admin_role)
- INDEX idx_is_active (is_active)

---

## 二十、操作日志表 (operation_logs)

**表名**：`operation_logs`
**用途**：记录管理员操作日志，审计追溯

| 字段名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | BIGINT | 是 | 主键，自增 |
| operator_id | BIGINT | 是 | 操作人用户 id，外键 |
| operation_type | VARCHAR(50) | 是 | 操作类型：audit / delete / update / export / login |
| target_type | VARCHAR(50) | 否 | 操作对象类型 |
| target_id | BIGINT | 否 | 操作对象 id |
| operation_desc | TEXT | 否 | 操作描述 |
| request_data | TEXT | 否 | 请求数据，JSON |
| ip_address | VARCHAR(50) | 否 | 操作 IP |
| user_agent | VARCHAR(500) | 否 | 用户代理 |
| created_at | TIMESTAMP | 是 | 创建时间 |

**索引**：
- PRIMARY KEY (id)
- INDEX idx_operator_id (operator_id)
- INDEX idx_operation_type (operation_type)
- INDEX idx_target (target_type, target_id)
- INDEX idx_created_at (created_at)

---

## 二十一、专业字典表 (majors)

**表名**：`majors`
**用途**：专业字典表，规范化专业名称

| 字段名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | BIGINT | 是 | 主键，自增 |
| major_code | VARCHAR(50) | 是 | 专业代码，唯一 |
| major_name | VARCHAR(100) | 是 | 专业名称 |
| major_category | VARCHAR(100) | 是 | 专业类别，如：工学、理学、文学 |
| college_id | BIGINT | 否 | 所属学院 id，外键（可选） |
| description | TEXT | 否 | 专业描述 |
| is_active | BOOLEAN | 是 | 是否启用，默认 true |
| created_at | TIMESTAMP | 是 | 创建时间 |
| updated_at | TIMESTAMP | 是 | 更新时间 |

**索引**：
- PRIMARY KEY (id)
- UNIQUE INDEX idx_major_code (major_code)
- INDEX idx_major_category (major_category)
- INDEX idx_college_id (college_id)

---

## 二十二、系统配置表 (system_configs)

**表名**：`system_configs`
**用途**：平台系统配置参数

| 字段名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | BIGINT | 是 | 主键，自增 |
| config_key | VARCHAR(100) | 是 | 配置键，唯一 |
| config_value | TEXT | 是 | 配置值 |
| config_type | ENUM | 是 | 类型：string / number / boolean / json |
| config_group | VARCHAR(50) | 否 | 配置分组 |
| description | VARCHAR(500) | 否 | 配置说明 |
| is_public | BOOLEAN | 是 | 是否公开，默认 false |
| created_at | TIMESTAMP | 是 | 创建时间 |
| updated_at | TIMESTAMP | 是 | 更新时间 |

**索引**：
- PRIMARY KEY (id)
- UNIQUE INDEX idx_config_key (config_key)
- INDEX idx_config_group (config_group)

---

## 二十三、表统计汇总（更新版）

| 序号 | 表名 | 中文名 | 字段数量 |
|------|------|--------|---------|
| 1 | users | 用户表 | 13 |
| 2 | students | 学生信息表 | 20 |
| 3 | companies | 企业信息表 | 23 |
| 4 | colleges | 学院表 | 12 |
| 5 | jobs | 岗位表 | 25 |
| 6 | resumes | 简历表 | 18 |
| 7 | applications | 投递记录表 | 14 |
| 8 | job_fairs | 招聘会表 | 20 |
| 9 | job_fair_companies | 招聘会企业报名表 | 11 |
| 10 | job_fair_students | 招聘会学生报名表 | 7 |
| 11 | audit_logs | 审核记录表 | 7 |
| 12 | ai_interactions | AI交互记录表 | 10 |
| 13 | statistics | 统计数据表 | 17 |
| 14 | messages | 消息表 | 12 |
| 15 | favorites | 收藏表 | 5 |
| 16 | interviews | 面试记录表 | 19 |
| 17 | announcements | 公告表 | 16 |
| 18 | reports | 举报反馈表 | 15 |
| 19 | admin_users | 管理员表 | 11 |
| 20 | operation_logs | 操作日志表 | 11 |
| 21 | majors | 专业字典表 | 9 |
| 22 | system_configs | 系统配置表 | 9 |
| **总计** | **22 张表** | - | **302 个字段** |

---

## 二十五、字段类型说明

| 类型 | 说明 |
|------|------|
| BIGINT | 64位整数，用于主键和外键 |
| VARCHAR(n) | 可变长度字符串，n 为最大长度 |
| TEXT | 长文本，无长度限制 |
| ENUM | 枚举类型，限定可选值 |
| BOOLEAN | 布尔类型，true/false |
| INT | 32位整数 |
| DECIMAL(m,n) | 精确小数，m 为总位数，n 为小数位数 |
| DATE | 日期，格式 YYYY-MM-DD |
| TIMESTAMP | 时间戳，包含日期和时间 |

---

**输出完成，停止等待确认。**

---

## 二十六、新增表说明

### 新增表优先级

| 优先级 | 表名 | 说明 |
|--------|------|------|
| ⭐⭐⭐ 高 | interviews | 面试功能必需，记录面试安排和结果 |
| ⭐⭐ 中 | announcements | 招就处发布公告、政策通知 |
| ⭐⭐ 中 | reports | 用户举报违规信息，维护平台秩序 |
| ⭐⭐ 中 | admin_users | 多管理员权限管理 |
| ⭐ 低 | operation_logs | 操作审计，安全合规 |
| ⭐ 低 | majors | 专业字典，数据规范化 |
| ⭐ 低 | system_configs | 系统配置，灵活参数管理 |

### 新增表用途详解

**1. 面试记录表 (interviews)**
- 企业邀请学生面试，发送面试通知
- 学生查看面试安排（时间、地点、类型）
- 记录面试结果和反馈
- 统计面试通过率、面试数量

**2. 公告表 (announcements)**
- 招就处发布就业政策、通知公告
- 平台活动、重要通知
- 按目标受众分类推送
- 支持置顶、浏览统计

**3. 举报反馈表 (reports)**
- 学生举报虚假岗位、违规企业
- 企业举报恶意投递
- 招就处处理举报，维护平台秩序
- 记录处理结果和证据

**4. 管理员表 (admin_users)**
- 招就处多个管理员账户
- 不同管理员角色权限
- 超级管理员、普通管理员、操作员
- 权限细粒度控制

**5. 操作日志表 (operation_logs)**
- 记录管理员所有操作
- 审计追溯，安全合规
- 登录日志、审核日志、删除日志
- 异常行为监控

**6. 专业字典表 (majors)**
- 规范化专业名称
- 专业类别管理
- 关联学院专业
- 数据一致性保证

**7. 系统配置表 (system_configs)**
- 平台参数配置
- 灵活调整业务规则
- 无需修改代码
- 支持分组管理
