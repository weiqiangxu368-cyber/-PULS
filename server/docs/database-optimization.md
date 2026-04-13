# 数据库查询优化指南

## 一、索引优化

### 核心表索引建议

#### users表
```sql
-- 主键索引（已存在）
PRIMARY KEY (id);

-- 角色索引（频繁查询）
CREATE INDEX idx_users_role ON users(role);

-- 创建时间索引（排序查询）
CREATE INDEX idx_users_created_at ON users(created_at DESC);
```

#### students表
```sql
-- 主键索引
PRIMARY KEY (student_id);

-- 用户ID索引（关联查询）
CREATE INDEX idx_students_user_id ON students(user_id);

-- 学院ID索引（统计分析）
CREATE INDEX idx_students_college_id ON students(college_id);

-- 专业索引（筛选查询）
CREATE INDEX idx_students_major ON students(major);

-- 就业状态索引（状态筛选）
CREATE INDEX idx_students_employment_status ON students(employment_status);
```

#### jobs表
```sql
-- 主键索引
PRIMARY KEY (id);

-- 企业ID索引（企业查询自己的职位）
CREATE INDEX idx_jobs_enterprise_id ON jobs(enterprise_id);

-- 状态索引（职位状态筛选）
CREATE INDEX idx_jobs_status ON jobs(status);

-- 创建时间索引（最新职位排序）
CREATE INDEX idx_jobs_created_at ON jobs(created_at DESC);

-- 职位类型索引（分类查询）
CREATE INDEX idx_jobs_job_type ON jobs(job_type);

-- 复合索引：状态+创建时间（常用查询组合）
CREATE INDEX idx_jobs_status_created ON jobs(status, created_at DESC);
```

#### applications表
```sql
-- 主键索引
PRIMARY KEY (id);

-- 学生ID索引（学生查询投递记录）
CREATE INDEX idx_applications_student_id ON applications(student_id);

-- 职位ID索引（职位查询投递者）
CREATE INDEX idx_applications_job_id ON applications(job_id);

-- 状态索引（状态筛选）
CREATE INDEX idx_applications_status ON applications(status);

-- 创建时间索引（投递时间排序）
CREATE INDEX idx_applications_created_at ON applications(created_at DESC);

-- 复合索引：学生+状态（学生筛选投递状态）
CREATE INDEX idx_applications_student_status ON applications(student_id, status);
```

#### enterprises表
```sql
-- 主键索引
PRIMARY KEY (id);

-- 用户ID索引
CREATE INDEX idx_enterprises_user_id ON enterprises(user_id);

-- 审核状态索引
CREATE INDEX idx_enterprises_audit_status ON enterprises(audit_status);

-- 行业索引（行业筛选）
CREATE INDEX idx_enterprises_industry ON enterprises(industry);
```

## 二、查询优化实践

### 避免N+1查询

❌ **错误示例**：
```typescript
const students = await db.select().from(students);
for (const student of students) {
  student.applications = await db.select()
    .from(applications)
    .where(eq(applications.student_id, student.id));
}
```

✅ **正确示例**：
```typescript
// 方式1：关联查询
const result = await db
  .select()
  .from(students)
  .leftJoin(applications, eq(students.id, applications.student_id));

// 方式2：批量查询
const students = await db.select().from(students);
const studentIds = students.map(s => s.id);
const allApplications = await db.select()
  .from(applications)
  .where(inArray(applications.student_id, studentIds));

// 在应用层组装数据
const applicationsByStudent = _.groupBy(allApplications, 'student_id');
students.forEach(s => {
  s.applications = applicationsByStudent[s.id] || [];
});
```

### 分页优化

❌ **错误示例**（大数据量时性能差）：
```typescript
const result = await db.select()
  .from(jobs)
  .limit(20)
  .offset(10000); // 深度分页性能差
```

✅ **正确示例**（游标分页）：
```typescript
// 使用游标分页
const result = await db.select()
  .from(jobs)
  .where(lt(jobs.id, lastId)) // 上一页最后一条记录ID
  .orderBy(desc(jobs.id))
  .limit(20);
```

### 索引使用优化

#### 确保查询使用索引

✅ **使用索引的查询**：
```typescript
// 使用索引字段查询
await db.select().from(jobs).where(eq(jobs.status, 'active'));

// 使用复合索引
await db.select().from(jobs)
  .where(and(
    eq(jobs.status, 'active'),
    gt(jobs.created_at, lastWeek)
  ));
```

❌ **不使用索引的查询**：
```typescript
// 使用函数导致索引失效
await db.select().from(jobs)
  .where(sql`LOWER(title) LIKE '%engineer%'`);

// 使用OR可能导致索引失效
await db.select().from(jobs)
  .where(or(
    eq(jobs.status, 'active'),
    eq(jobs.status, 'pending')
  ));
```

## 三、慢查询监控

### 开启慢查询日志

```sql
-- PostgreSQL配置
ALTER SYSTEM SET log_min_duration_statement = 1000; -- 记录超过1秒的查询
SELECT pg_reload_conf();
```

### 分析慢查询

```sql
-- 使用EXPLAIN ANALYZE分析查询计划
EXPLAIN ANALYZE
SELECT * FROM jobs WHERE status = 'active' ORDER BY created_at DESC LIMIT 20;
```

## 四、连接池优化

### Drizzle ORM连接池配置

```typescript
// server/src/storage/database/supabase-client.ts
const client = createClient(url, anonKey, {
  db: {
    pooler: 'transaction', // 使用事务级连接池
  },
  auth: {
    persistSession: false,
  },
  global: {
    headers: {
      'x-connection-pool-size': '20', // 连接池大小
    },
  },
});
```

## 五、缓存策略

### 查询结果缓存

```typescript
// 使用缓存助手
const cachedJobs = await cacheHelper.getCachedJobList(queryKey);
if (cachedJobs) {
  return cachedJobs;
}

const jobs = await db.select().from(jobs).where(...);
await cacheHelper.cacheJobList(queryKey, jobs);

return jobs;
```

### 缓存失效策略

```typescript
// 数据更新时清除缓存
await db.update(jobs).set({ status: 'closed' }).where(eq(jobs.id, id));
await cacheHelper.invalidateJobList();
```

## 六、批量操作优化

### 批量插入

❌ **错误示例**：
```typescript
for (const student of students) {
  await db.insert(students).values(student);
}
```

✅ **正确示例**：
```typescript
await db.insert(students).values(students);
```

### 批量更新

```typescript
// 使用事务批量更新
await db.transaction(async (tx) => {
  for (const update of updates) {
    await tx.update(jobs)
      .set(update.data)
      .where(eq(jobs.id, update.id));
  }
});
```

## 七、监控指标

### 关键指标

- **查询时间**: P95 < 100ms, P99 < 500ms
- **慢查询数**: < 10/小时
- **连接池使用率**: < 80%
- **缓存命中率**: > 70%

### 监控SQL

```sql
-- 查看当前活动连接
SELECT count(*) FROM pg_stat_activity;

-- 查看慢查询
SELECT query, mean_exec_time, calls
FROM pg_stat_statements
ORDER BY mean_exec_time DESC
LIMIT 10;

-- 查看表大小
SELECT
  schemaname,
  tablename,
  pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) AS size
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;
```

---

> **优化目标**: 查询响应时间 < 100ms, 慢查询 < 1%, 缓存命中率 > 70%
