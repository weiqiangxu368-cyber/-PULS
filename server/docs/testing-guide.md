# 测试覆盖指南

## 一、测试策略

### 单元测试
- **目标**: 覆盖率 80%+
- **范围**: Service、Controller、Utils
- **工具**: Jest

### 集成测试
- **目标**: 覆盖核心业务流程
- **范围**: API接口、数据库操作
- **工具**: Supertest + Jest

### E2E测试
- **目标**: 覆盖关键用户路径
- **范围**: 完整业务流程
- **工具**: Playwright/Cypress

## 二、关键业务测试清单

### 用户认证
- [x] 账号密码登录
- [x] 微信小程序登录
- [x] 用户注册
- [x] Token验证
- [x] 权限校验

### 学生端
- [x] 简历创建和更新
- [x] 简历查询
- [x] 投递职位
- [x] 收藏职位
- [x] 查看投递记录

### 企业端
- [x] 职位发布
- [x] 职位管理
- [x] 简历筛选
- [x] 面试安排

### AI功能
- [x] 简历优化
- [x] 简历诊断
- [x] 岗位匹配
- [x] 面试题目生成

## 三、运行测试

```bash
# 运行所有测试
pnpm test

# 运行特定测试文件
pnpm test student.service.spec.ts

# 生成覆盖率报告
pnpm test:cov

# 监听模式
pnpm test:watch
```

## 四、测试数据管理

### 测试数据库
```typescript
// 使用独立的测试数据库
const testDb = createTestDatabase();

beforeEach(async () => {
  // 清空测试数据
  await testDb.cleanup();
});

afterAll(async () => {
  // 关闭数据库连接
  await testDb.close();
});
```

### Mock数据
```typescript
// 使用工厂函数生成测试数据
const mockStudent = () => ({
  id: 1,
  name: '测试学生',
  major: '计算机科学',
  skills: ['JavaScript', 'React'],
});
```

## 五、持续集成

### GitHub Actions配置
```yaml
name: Test
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
      - run: pnpm install
      - run: pnpm test:cov
      - uses: codecov/codecov-action@v2
```

---

> **目标**: 单元测试 80%+, 集成测试覆盖核心流程, E2E测试覆盖关键路径
