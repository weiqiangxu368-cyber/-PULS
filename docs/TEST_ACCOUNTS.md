# 高校就业服务平台 - 测试账号

## 📝 测试账号列表

### 学生账号
- **用户名**: `student1`
- **密码**: `123456`
- **角色**: 学生
- **权限**: 浏览岗位、投递简历、参加招聘会等

### 企业账号
- **用户名**: `company1`
- **密码**: `123456`
- **角色**: 企业
- **权限**: 发布岗位、查看简历、安排面试等

### 学院账号
- **用户名**: `college1`
- **密码**: `123456`
- **角色**: 学院
- **权限**: 管理本院学生、审核企业、组织招聘会等

### 管理员账号
- **用户名**: `admin`
- **密码**: `admin123`
- **角色**: 管理员
- **权限**: 系统管理、数据统计、权限控制等

---

## ⚠️ 安全提示

### 生产环境部署前必须修改：

1. **修改所有测试账号密码**
   ```bash
   # 登录后立即修改密码
   # 或者在数据库中直接更新密码
   ```

2. **修改 JWT 密钥**
   ```bash
   # 修改 server/.env 文件
   JWT_SECRET=your-production-secret-key-here
   ```

3. **删除测试账号脚本**
   ```bash
   rm server/src/create-test-users.ts
   rm server/src/test-auth.ts
   ```

4. **创建强密码策略**
   - 最少 8 位字符
   - 包含大小写字母、数字和特殊字符
   - 定期更换密码

---

## 🚀 创建测试账号

### 方式 1：运行创建脚本

```bash
cd server
pnpm tsx src/create-test-users.ts
```

### 方式 2：手动在数据库中创建

```sql
-- 密码是 '123456' 经过 bcrypt 加密后的值
INSERT INTO users (username, password, role, nickname, status) VALUES
('student1', '$2b$10$YourHashedPasswordHere', 'student', '测试学生', 'active'),
('company1', '$2b$10$YourHashedPasswordHere', 'enterprise', '测试企业', 'active'),
('college1', '$2b$10$YourHashedPasswordHere', 'college', '测试学院', 'active');
```

---

## 🔐 权限说明

| 角色 | 权限范围 | 功能模块 |
|------|---------|---------|
| 学生 | 个人中心 | 岗位浏览、简历管理、投递申请、招聘会、面试 |
| 企业 | 企业后台 | 岗位发布、简历查看、面试安排、校园招聘 |
| 学院 | 学院管理 | 学生管理、企业审核、招聘会组织、数据统计 |
| 招就处 | 全校管理 | 企业审核、招聘会审批、数据统计、系统配置 |
| 教育厅 | 多校管理 | 多校数据、统计报表、决策支持 |

---

## 📌 登录流程

1. 访问系统登录页面
2. 输入用户名和密码
3. 根据角色自动跳转到对应页面：
   - 学生 → 学生首页
   - 企业 → 企业后台
   - 学院 → 学院管理
   - 管理员 → 管理后台

---

## 💡 开发提示

### 修改密码

登录后在个人中心修改密码，或使用 API：

```bash
curl -X POST http://localhost:3000/api/auth/change-password \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"oldPassword": "123456", "newPassword": "newpassword123"}'
```

### 重置密码

如果是管理员，可以重置其他用户密码：

```bash
curl -X POST http://localhost:3000/api/admin/users/:userId/reset-password \
  -H "Authorization: Bearer ADMIN_TOKEN"
```

---

**⚠️ 重要：生产环境部署前务必修改所有默认密码！**
