# TypeScript类型优化指南

## 一、常见类型问题

### 替换any类型

❌ **错误示例**：
```typescript
const data: any = await fetchData();
const result: any = processData(data);
```

✅ **正确示例**：
```typescript
interface UserData {
  id: number;
  name: string;
  email: string;
}

interface ProcessResult {
  success: boolean;
  data: UserData[];
}

const data: UserData[] = await fetchData();
const result: ProcessResult = processData(data);
```

## 二、类型定义最佳实践

### 使用接口定义数据结构

```typescript
// 用户类型
export interface User {
  id: number;
  username: string;
  role: 'student' | 'enterprise' | 'college' | 'employment_office' | 'education_dept';
  created_at: string;
}

// 学生简历类型
export interface StudentProfile {
  student_id: number;
  user_id: number;
  name: string;
  gender: 'male' | 'female';
  major: string;
  skills: string[];
  education: Education[];
  experience: Experience[];
}

// 职位类型
export interface Job {
  id: number;
  enterprise_id: number;
  title: string;
  job_type: 'full_time' | 'part_time' | 'internship';
  salary_range: string;
  location: string;
  requirements: string[];
  status: 'active' | 'closed' | 'draft';
}
```

### 使用类型别名

```typescript
// 联合类型
export type UserRole = 'student' | 'enterprise' | 'admin';

// 可空类型
export type Maybe<T> = T | null | undefined;

// 分页响应
export type PaginatedResponse<T> = {
  list: T[];
  total: number;
  page: number;
  pageSize: number;
};
```

### 使用泛型

```typescript
// 通用API响应
export interface ApiResponse<T = any> {
  code: number;
  message: string;
  data: T;
}

// 通用Service方法
async findById<T>(id: number): Promise<T | null> {
  // 实现
}
```

## 三、严格模式配置

```json
// tsconfig.json
{
  "compilerOptions": {
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "strictFunctionTypes": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true
  }
}
```

## 四、类型守卫

```typescript
// 类型判断函数
function isStudent(user: User): user is StudentUser {
  return user.role === 'student';
}

// 使用类型守卫
if (isStudent(user)) {
  console.log(user.student_id); // TypeScript知道这是StudentUser类型
}
```

## 五、DTO类型定义

```typescript
// 创建用户DTO
export class CreateUserDto {
  @IsString()
  @IsNotEmpty()
  username: string;

  @IsString()
  @MinLength(6)
  password: string;

  @IsEnum(['student', 'enterprise'])
  role: UserRole;
}

// 更新用户DTO
export class UpdateUserDto extends PartialType(CreateUserDto) {
  @IsNumber()
  id: number;
}
```

---

> **目标**: 替换所有any类型，启用strict模式，类型覆盖率达到100%
