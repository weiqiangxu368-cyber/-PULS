# NestJS 常见问题排查手册

> 本文档记录 NestJS 开发中遇到的复杂问题及排查思路，方便后续遇到类似问题时快速定位和解决。

---

## 目录

- [1. 路由参数验证失败](#1-路由参数验证失败)
  - [1.1 Validation failed (numeric string is expected)](#11-validation-failed-numeric-string-is-expected)
- [2. 文件上传问题](#2-文件上传问题)
- [3. 跨域问题](#3-跨域问题)

---

## 1. 路由参数验证失败

### 1.1 Validation failed (numeric string is expected)

#### 问题描述

调用接口时返回错误：
```json
{
  "message": "Validation failed (numeric string is expected)",
  "error": "Bad Request",
  "statusCode": 400
}
```

#### 错误含义

系统期望接收一个**数字格式的字符串**，但实际传入的内容不符合这个要求。这是 NestJS 的 `ParseIntPipe` 在验证 URL 参数时抛出的错误。

#### 常见原因

| 原因 | 场景 | 排查方法 |
|------|------|----------|
| **路由顺序问题** | 动态路由 `:id` 定义在具体路由之前 | 检查 `@Controller` 内的路由定义顺序 |
| 参数类型错误 | 传入了字符串而非数字 | 检查请求参数类型 |
| Multer 配置错误 | `limits` 中使用表达式 | 使用常量替代表达式 |

#### 排查步骤

##### 步骤 1：确认错误的真实来源

```bash
# 搜索错误源码位置
grep -r "numeric string" node_modules/@nestjs/common
```

如果来自 `ParseIntPipe`，说明问题出在 URL 参数验证。

##### 步骤 2：检查路由定义顺序

**这是最常见的原因！**

NestJS 路由按**定义顺序**匹配。如果动态路由 `:id` 定义在具体路径之前，请求会被错误捕获：

```typescript
// ❌ 错误：upload-cover 被 :id 捕获
@Controller('admin/jobfairs')
export class AdminJobfairController {
  @Post(':id')              // 这个会先匹配 upload-cover！
  async updateJobfair(@Param('id', ParseIntPipe) id: number) {}

  @Post('upload-cover')     // 这个永远不会被匹配到
  async uploadCoverImage(@UploadedFile() file: any) {}
}
```

```typescript
// ✅ 正确：具体路径在前，动态路由在后
@Controller('admin/jobfairs')
export class AdminJobfairController {
  @Post('upload-cover')     // 这个会先匹配
  async uploadCoverImage(@UploadedFile() file: any) {}

  @Post(':id')              // 这个处理剩余情况
  async updateJobfair(@Param('id', ParseIntPipe) id: number) {}
}
```

**排查命令**：
```bash
# 查看控制器中所有 POST 路由的顺序
grep -n "@Post" src/modules/xxx.controller.ts
```

##### 步骤 3：检查 Multer 配置

如果错误发生在文件上传接口，检查 Multer 配置：

```typescript
// ❌ 错误：使用表达式
MulterModule.register({
  limits: {
    fileSize: 5 * 1024 * 1024,  // 可能触发参数验证
  },
})

// ✅ 正确：使用常量
MulterModule.register({
  limits: {
    fileSize: 5242880,  // 5MB
  },
})
```

##### 步骤 4：验证路由注册

检查实际注册的路由：

```bash
# 启动服务后查看日志中的路由映射
# 寻找类似 "Mapped {/api/xxx/upload-cover, POST} route" 的日志
grep "Mapped.*upload-cover" /tmp/coze-logs/dev.log
```

#### 完整排查流程图

```
收到 "Validation failed (numeric string is expected)" 错误
    │
    ▼
1. 搜索源码确认错误来源
   └─► 来自 ParseIntPipe → 继续
   └─► 来自其他 → 查看其他章节
    │
    ▼
2. 检查路由定义顺序
   ├─► 动态路由在具体路径前 → 调整顺序
   └─► 顺序正确 → 继续
    │
    ▼
3. 检查 Multer 配置
   ├─► 使用表达式 → 改用常量
   └─► 配置正确 → 继续
    │
    ▼
4. 验证服务重启后问题修复
```

#### 本次案例

**问题**：封面图片上传接口 `POST /api/admin/jobfairs/upload-cover` 报错

**原因**：控制器中 `@Post(':id')` 定义在 `@Post('upload-cover')` 之前，请求被 `:id` 路由捕获，`upload-cover` 被当作 id 参数传给 `ParseIntPipe` 验证

**解决**：将 `upload-cover` 路由移到 `:id` 相关路由之前

---

## 2. 文件上传问题

### 2.1 H5 端文件上传失败

#### 问题描述

H5 端调用 `Network.uploadFile` 失败，报错 "getFileInfo:fail"

#### 排查思路

1. **H5 端不支持 `Taro.getFileInfo`**
   - 改用 `chooseImage` 返回的 `tempFiles[0].size` 获取文件大小
   - 添加 undefined 检查兼容处理

2. **后端 Multer 配置**
   - 使用 `diskStorage()` 或 `memoryStorage()`
   - `limits.fileSize` 使用常量而非表达式

3. **跨端兼容性**
   - 前端使用 `Network.uploadFile()` 而非 `Taro.uploadFile()`
   - 后端同时支持 `file.buffer` (H5) 和 `file.path` (小程序)

---

## 3. 跨域问题

### 3.1 CORS 配置

确保 `main.ts` 中配置了 CORS：

```typescript
app.enableCors({
  origin: true,
  credentials: true,
})
```

---

## 常用排查命令

```bash
# 1. 查看服务日志
tail -100 /tmp/coze-logs/dev.log

# 2. 搜索错误
grep -iE "error|exception" /tmp/coze-logs/dev.log | tail -20

# 3. 查看前端控制台
tail -50 /app/work/logs/bypass/console.log

# 4. 测试 API（带认证）
TOKEN=$(curl -s -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"sa","password":"sa"}' | \
  grep -o '"token":"[^"]*"' | cut -d'"' -f4)
curl -X POST http://localhost:3000/api/xxx \
  -H "Authorization: Bearer $TOKEN" \
  -F "file=@/tmp/test.txt"

# 5. 检查路由定义
grep -n "@Post\|@Get" src/modules/xxx.controller.ts

# 6. 验证 API 路由注册
grep "Mapped.*{/api/xxx" /tmp/coze-logs/dev.log
```

---

## 更新记录

| 日期 | 问题 | 解决思路 |
|------|------|----------|
| 2026-04-10 | Validation failed (numeric string is expected) | 路由顺序问题，将具体路径移到动态路由之前 |
