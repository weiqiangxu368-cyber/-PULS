import { z } from 'zod'

// 微信登录 DTO
export const wxLoginDto = z.object({
  code: z.string().min(1, '微信登录 code 不能为空'),
  role: z.enum(['student', 'enterprise', 'college', 'admin', 'education']).default('student'),
  nickname: z.string().max(100).optional(),
  avatar: z.string().max(500).optional(),
})

export type WxLoginDto = z.infer<typeof wxLoginDto>

// 账号密码登录 DTO
export const accountLoginDto = z.object({
  username: z.string().min(1, '用户名不能为空'),
  password: z.string().min(1, '密码不能为空'),
})

export type AccountLoginDto = z.infer<typeof accountLoginDto>

// 更新用户信息 DTO
export const updateUserDto = z.object({
  nickname: z.string().max(100).optional(),
  avatar: z.string().max(500).optional(),
  phone: z.string().max(20).optional(),
})

export type UpdateUserDto = z.infer<typeof updateUserDto>

// JWT Payload
export interface JwtPayload {
  userId: number
  openid?: string
  username?: string
  role: string
  adminRole?: string
  iat?: number
  exp?: number
}

// 学生注册 DTO
export const studentRegisterDto = z.object({
  username: z.string().min(3, '用户名至少3个字符').max(50, '用户名最多50个字符'),
  password: z.string().min(6, '密码至少6个字符').max(100, '密码最多100个字符'),
  email: z.string().email('请输入有效的邮箱地址'),
  student_no: z.string().min(1, '学号不能为空').max(50, '学号最多50个字符'),
  name: z.string().min(1, '姓名不能为空').max(50, '姓名最多50个字符'),
  gender: z.enum(['male', 'female'], { message: '性别必须是 male 或 female' }),
  college_id: z.number().int().positive('请选择有效的学院'),
  major: z.string().min(1, '专业不能为空').max(100, '专业最多100个字符'),
  grade: z.string().min(1, '年级不能为空').max(20, '年级最多20个字符'),
  education_level: z.enum(['bachelor', 'master', 'doctor'], { message: '学历必须是 bachelor、master 或 doctor' }),
  graduation_year: z.number().int().min(2000, '毕业年份不合法').max(2030, '毕业年份不合法'),
})

export type StudentRegisterDto = z.infer<typeof studentRegisterDto>

// 企业注册 DTO
export const enterpriseRegisterDto = z.object({
  username: z.string().min(3, '用户名至少3个字符').max(50, '用户名最多50个字符'),
  password: z.string().min(6, '密码至少6个字符').max(100, '密码最多100个字符'),
  email: z.string().email('请输入有效的邮箱地址'),
  company_name: z.string().min(1, '公司名称不能为空').max(100, '公司名称最多100个字符'),
  credit_code: z.string().min(1, '统一社会信用代码不能为空').max(50, '统一社会信用代码最多50个字符'),
  company_type: z.enum(['private', 'state', 'foreign', 'joint'], { message: '公司类型不合法' }),
  industry: z.string().min(1, '所属行业不能为空').max(100, '所属行业最多100个字符'),
  scale: z.enum(['0-50', '50-150', '150-500', '500-1000', '1000+'], { message: '公司规模必须是 0-50、50-150、150-500、500-1000 或 1000+' }),
  address: z.string().min(1, '公司地址不能为空').max(200, '公司地址最多200个字符'),
  province: z.string().min(1, '省份不能为空').max(50, '省份最多50个字符'),
  city: z.string().min(1, '城市不能为空').max(50, '城市最多50个字符'),
  contact_person: z.string().min(1, '联系人不能为空').max(50, '联系人最多50个字符'),
  contact_phone: z.string().min(1, '联系电话不能为空').max(20, '联系电话最多20个字符'),
  contact_email: z.string().email('请输入有效的联系邮箱').optional(),
  business_license: z.string().min(1, '营业执照不能为空').max(500, '营业执照最多500个字符'),
  description: z.string().max(2000, '公司介绍最多2000个字符').optional(),
})

export type EnterpriseRegisterDto = z.infer<typeof enterpriseRegisterDto>

// 招就处注册 DTO
export const educationAdminRegisterDto = z.object({
  username: z.string().min(3, '用户名至少3个字符').max(50, '用户名最多50个字符'),
  password: z.string().min(6, '密码至少6个字符').max(100, '密码最多100个字符'),
  email: z.string().email('请输入有效的邮箱地址'),
  admin_name: z.string().min(1, '姓名不能为空').max(50, '姓名最多50个字符'),
  province: z.string().min(1, '省份不能为空').max(50, '省份最多50个字符'),
  invite_code: z.string().min(1, '邀请码不能为空').max(50, '邀请码最多50个字符'),
})

export type EducationAdminRegisterDto = z.infer<typeof educationAdminRegisterDto>
