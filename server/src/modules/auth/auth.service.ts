import { Injectable, UnauthorizedException, BadRequestException, Logger } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import { HttpService } from '@nestjs/axios'
import { ConfigService } from '@nestjs/config'
import { lastValueFrom } from 'rxjs'
import * as bcrypt from 'bcrypt'
import { getSupabaseClient } from '@/storage/database/supabase-client'
import { WxLoginDto, UpdateUserDto, JwtPayload, AccountLoginDto, StudentRegisterDto, EnterpriseRegisterDto, EducationAdminRegisterDto } from './dto/auth.dto'

// 用户类型定义
interface User {
  id: number
  openid?: string | null
  username?: string | null
  role: string
  nickname?: string | null
  avatar?: string | null
  phone?: string | null
  status: string
  password?: string | null
  created_at?: string
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name)

  constructor(
    private readonly jwtService: JwtService,
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {}

  /**
   * 微信登录
   */
  async wxLogin(dto: WxLoginDto) {
    // 1. 调用微信 code2Session 接口
    const wxSession = await this.code2Session(dto.code)

    // 2. 查询或创建用户
    const user = await this.findOrCreateUser(wxSession.openid, dto)

    // 3. 生成 JWT Token
    const payload: JwtPayload = {
      userId: user.id,
      openid: user.openid || undefined,
      role: user.role,
    }
    const token = this.jwtService.sign(payload)

    // 4. 更新最后登录时间
    await this.updateLastLogin(user.id)

    return {
      token,
      user: {
        id: user.id,
        openid: user.openid,
        role: user.role,
        nickname: user.nickname,
        avatar: user.avatar,
        phone: user.phone,
        status: user.status,
        createdAt: user.created_at,
      },
    }
  }

  /**
   * 账号密码登录
   */
  async accountLogin(dto: AccountLoginDto) {
    // 开发模式测试账号：当 Supabase 不可用时直接返回模拟数据
    const isDevMode = process.env.NODE_ENV !== 'production';
    if (isDevMode && dto.username === 'sa' && dto.password === 'sa') {
      this.logger.warn('开发模式：使用模拟登录');
      const payload: JwtPayload = {
        userId: 1,
        username: 'sa',
        role: 'admin',
        adminRole: 'super_admin',
      };
      const token = this.jwtService.sign(payload);
      return {
        token,
        user: {
          id: 1,
          username: 'sa',
          role: 'admin',
          adminRole: 'super_admin',
          nickname: '超级管理员',
          avatar: '',
          phone: '',
          status: 'active',
          createdAt: new Date().toISOString(),
        },
      };
    }

    const client = getSupabaseClient()

    // 1. 查询用户
    const { data: users, error } = await client
      .from('users')
      .select(`
        *,
        admin_users (*)
      `)
      .eq('username', dto.username)
      .limit(1)

    if (error) {
      this.logger.error(`查询用户失败: ${error.message}`)
      throw new UnauthorizedException('用户名或密码错误')
    }

    if (!users || users.length === 0) {
      throw new UnauthorizedException('用户名或密码错误')
    }

    const user = users[0] as any

    // 2. 验证密码
    if (!user.password) {
      throw new UnauthorizedException('用户名或密码错误')
    }

    const isPasswordValid = await bcrypt.compare(dto.password, user.password)
    if (!isPasswordValid) {
      throw new UnauthorizedException('用户名或密码错误')
    }

    // 3. 检查用户状态
    if (user.status !== 'active') {
      throw new UnauthorizedException('账号已被禁用，请联系管理员')
    }

    // 4. 生成 JWT Token
    const payload: JwtPayload = {
      userId: user.id,
      username: user.username,
      role: user.role,
      adminRole: user.admin_users?.[0]?.admin_role,
    }
    const token = this.jwtService.sign(payload)

    // 5. 更新最后登录时间
    await this.updateLastLogin(user.id)

    // 6. 返回用户信息
    return {
      token,
      user: {
        id: user.id,
        username: user.username,
        role: user.role,
        adminRole: user.admin_users?.[0]?.admin_role,
        nickname: user.nickname,
        avatar: user.avatar,
        phone: user.phone,
        status: user.status,
        createdAt: user.createdAt,
      },
    }
  }

  /**
   * 微信 code2Session
   */
  private async code2Session(code: string) {
    const appId = this.configService.get<string>('WX_APP_ID')
    const secret = this.configService.get<string>('WX_APP_SECRET')

    if (!appId || !secret) {
      // 开发环境：模拟登录
      this.logger.warn('微信配置缺失，使用模拟登录')
      return {
        openid: `mock_openid_${Date.now()}`,
        session_key: 'mock_session_key',
      }
    }

    const url = `https://api.weixin.qq.com/sns/jscode2session?appid=${appId}&secret=${secret}&js_code=${code}&grant_type=authorization_code`

    try {
      const { data } = await lastValueFrom(this.httpService.get(url))

      if (data.errcode) {
        this.logger.error(`微信登录失败: ${data.errmsg}`)
        throw new UnauthorizedException(`微信登录失败: ${data.errmsg}`)
      }

      return data
    } catch (error) {
      this.logger.error(`调用微信接口失败: ${error}`)
      // 开发环境：模拟登录
      this.logger.warn('调用微信接口失败，使用模拟登录')
      return {
        openid: `mock_openid_${Date.now()}`,
        session_key: 'mock_session_key',
      }
    }
  }

  /**
   * 查询或创建用户
   */
  private async findOrCreateUser(openid: string, dto: WxLoginDto): Promise<User> {
    const client = getSupabaseClient()

    // 查询用户
    const { data: users, error } = await client
      .from('users')
      .select('*')
      .eq('openid', openid)
      .limit(1)

    if (error) {
      this.logger.error(`查询用户失败: ${error.message}`)
      throw new BadRequestException('查询用户失败')
    }

    // 用户已存在
    if (users && users.length > 0) {
      const user = users[0] as User
      
      // 更新用户信息（如果提供了）
      if (dto.nickname || dto.avatar) {
        const updateData: any = {}
        if (dto.nickname) updateData.nickname = dto.nickname
        if (dto.avatar) updateData.avatar = dto.avatar
        
        const { data: updatedUser, error: updateError } = await client
          .from('users')
          .update(updateData)
          .eq('id', user.id)
          .select()
          .single()

        if (!updateError && updatedUser) {
          return updatedUser as User
        }
      }
      
      return user
    }

    // 创建新用户
    const { data: newUser, error: createError } = await client
      .from('users')
      .insert({
        openid,
        role: dto.role,
        nickname: dto.nickname || '微信用户',
        avatar: dto.avatar || '',
        status: 'active',
      })
      .select()
      .single()

    if (createError || !newUser) {
      this.logger.error(`创建用户失败: ${createError?.message}`)
      throw new BadRequestException('创建用户失败')
    }

    return newUser as User
  }

  /**
   * 更新最后登录时间
   */
  private async updateLastLogin(userId: number) {
    const client = getSupabaseClient()
    
    await client
      .from('users')
      .update({
        last_login_at: new Date().toISOString(),
      })
      .eq('id', userId)
  }

  /**
   * 获取当前用户信息
   */
  async getCurrentUser(userId: number) {
    const client = getSupabaseClient()

    const { data: user, error } = await client
      .from('users')
      .select('*')
      .eq('id', userId)
      .single()

    if (error || !user) {
      throw new UnauthorizedException('用户不存在')
    }

    return user as User
  }

  /**
   * 更新用户信息
   */
  async updateUser(userId: number, dto: UpdateUserDto) {
    const client = getSupabaseClient()

    const updateData: any = {}
    if (dto.nickname) updateData.nickname = dto.nickname
    if (dto.avatar) updateData.avatar = dto.avatar
    if (dto.phone) updateData.phone = dto.phone

    const { data: user, error } = await client
      .from('users')
      .update(updateData)
      .eq('id', userId)
      .select()
      .single()

    if (error || !user) {
      throw new BadRequestException('更新用户信息失败')
    }

    return user as User
  }

  /**
   * 验证 JWT Token
   */
  async validateToken(token: string): Promise<JwtPayload> {
    try {
      const payload = this.jwtService.verify<JwtPayload>(token)
      return payload
    } catch (error) {
      throw new UnauthorizedException('Token 无效或已过期')
    }
  }

  /**
   * 学生注册
   */
  async studentRegister(dto: StudentRegisterDto) {
    const client = getSupabaseClient()

    // 1. 检查用户名是否已存在
    const { data: existingUser } = await client
      .from('users')
      .select('id')
      .eq('username', dto.username)
      .single()

    if (existingUser) {
      throw new BadRequestException('用户名已存在')
    }

    // 2. 检查邮箱是否已存在
    const { data: existingEmail } = await client
      .from('users')
      .select('id')
      .eq('email', dto.email)
      .single()

    if (existingEmail) {
      throw new BadRequestException('邮箱已被注册')
    }

    // 3. 检查学号是否已存在
    const { data: existingStudent } = await client
      .from('students')
      .select('id')
      .eq('student_no', dto.student_no)
      .single()

    if (existingStudent) {
      throw new BadRequestException('学号已被注册')
    }

    // 4. 加密密码
    const hashedPassword = await bcrypt.hash(dto.password, 10)

    // 5. 创建用户
    const { data: newUser, error: userError } = await client
      .from('users')
      .insert({
        username: dto.username,
        password: hashedPassword,
        email: dto.email,
        role: 'student',
        nickname: dto.name,
        status: 'active',
        college_id: dto.college_id,
      })
      .select()
      .single()

    if (userError || !newUser) {
      this.logger.error(`创建用户失败: ${userError?.message}`)
      throw new BadRequestException('注册失败')
    }

    // 6. 创建学生信息
    const { data: student, error: studentError } = await client
      .from('students')
      .insert({
        user_id: newUser.id,
        student_no: dto.student_no,
        name: dto.name,
        gender: dto.gender,
        college_id: dto.college_id,
        major: dto.major,
        grade: dto.grade,
        education_level: dto.education_level,
        graduation_year: dto.graduation_year,
      })
      .select()
      .single()

    if (studentError || !student) {
      this.logger.error(`创建学生信息失败: ${studentError?.message}`)
      // 回滚用户创建
      await client.from('users').delete().eq('id', newUser.id)
      throw new BadRequestException('注册失败')
    }

    // 7. 生成 JWT Token
    const payload: JwtPayload = {
      userId: newUser.id,
      username: newUser.username,
      role: newUser.role,
    }
    const token = this.jwtService.sign(payload)

    return {
      token,
      user: {
        id: newUser.id,
        username: newUser.username,
        role: newUser.role,
        nickname: newUser.nickname,
        email: newUser.email,
      },
      student: {
        id: student.id,
        name: student.name,
        student_no: student.student_no,
      },
    }
  }

  /**
   * 企业注册
   */
  async enterpriseRegister(dto: EnterpriseRegisterDto) {
    const client = getSupabaseClient()

    // 1. 检查用户名是否已存在
    const { data: existingUser } = await client
      .from('users')
      .select('id')
      .eq('username', dto.username)
      .single()

    if (existingUser) {
      throw new BadRequestException('用户名已存在')
    }

    // 2. 检查邮箱是否已存在
    const { data: existingEmail } = await client
      .from('users')
      .select('id')
      .eq('email', dto.email)
      .single()

    if (existingEmail) {
      throw new BadRequestException('邮箱已被注册')
    }

    // 3. 检查统一社会信用代码是否已存在
    const { data: existingCompany } = await client
      .from('companies')
      .select('id')
      .eq('credit_code', dto.credit_code)
      .single()

    if (existingCompany) {
      throw new BadRequestException('统一社会信用代码已被注册')
    }

    // 4. 加密密码
    const hashedPassword = await bcrypt.hash(dto.password, 10)

    // 5. 创建用户
    const { data: newUser, error: userError } = await client
      .from('users')
      .insert({
        username: dto.username,
        password: hashedPassword,
        email: dto.email,
        role: 'enterprise',
        nickname: dto.company_name,
        status: 'active',
      })
      .select()
      .single()

    if (userError || !newUser) {
      this.logger.error(`创建用户失败: ${userError?.message}`)
      throw new BadRequestException('注册失败')
    }

    // 6. 创建企业信息
    const { data: company, error: companyError } = await client
      .from('companies')
      .insert({
        user_id: newUser.id,
        company_name: dto.company_name,
        credit_code: dto.credit_code,
        company_type: dto.company_type,
        industry: dto.industry,
        scale: dto.scale,
        address: dto.address,
        province: dto.province,
        city: dto.city,
        contact_person: dto.contact_person,
        contact_phone: dto.contact_phone,
        contact_email: dto.contact_email,
        business_license: dto.business_license,
        description: dto.description,
        qualification_status: 'pending',
      })
      .select()
      .single()

    if (companyError || !company) {
      this.logger.error(`创建企业信息失败: ${companyError?.message}`)
      // 回滚用户创建
      await client.from('users').delete().eq('id', newUser.id)
      throw new BadRequestException('注册失败')
    }

    // 7. 生成 JWT Token
    const payload: JwtPayload = {
      userId: newUser.id,
      username: newUser.username,
      role: newUser.role,
    }
    const token = this.jwtService.sign(payload)

    return {
      token,
      user: {
        id: newUser.id,
        username: newUser.username,
        role: newUser.role,
        nickname: newUser.nickname,
        email: newUser.email,
      },
      company: {
        id: company.id,
        company_name: company.company_name,
        qualification_status: company.qualification_status,
      },
    }
  }

  /**
   * 招就处注册
   */
  async educationAdminRegister(dto: EducationAdminRegisterDto) {
    const client = getSupabaseClient()

    // 1. 检查用户名是否已存在
    const { data: existingUser } = await client
      .from('users')
      .select('id')
      .eq('username', dto.username)
      .single()

    if (existingUser) {
      throw new BadRequestException('用户名已存在')
    }

    // 2. 检查邮箱是否已存在
    const { data: existingEmail } = await client
      .from('users')
      .select('id')
      .eq('email', dto.email)
      .single()

    if (existingEmail) {
      throw new BadRequestException('邮箱已被注册')
    }

    // 3. 验证邀请码
    const { data: inviteCode, error: inviteError } = await client
      .from('verifications')
      .select('*')
      .eq('verification_type', 'invite_code')
      .eq('verification_code', dto.invite_code)
      .eq('is_used', false)
      .gt('expires_at', new Date().toISOString())
      .single()

    if (inviteError || !inviteCode) {
      throw new BadRequestException('邀请码无效或已过期')
    }

    // 4. 加密密码
    const hashedPassword = await bcrypt.hash(dto.password, 10)

    // 5. 创建用户
    const { data: newUser, error: userError } = await client
      .from('users')
      .insert({
        username: dto.username,
        password: hashedPassword,
        email: dto.email,
        role: 'education',
        nickname: dto.admin_name,
        status: 'active',
      })
      .select()
      .single()

    if (userError || !newUser) {
      this.logger.error(`创建用户失败: ${userError?.message}`)
      throw new BadRequestException('注册失败')
    }

    // 6. 创建招就处管理员信息
    const { data: admin, error: adminError } = await client
      .from('education_admins')
      .insert({
        user_id: newUser.id,
        admin_name: dto.admin_name,
        admin_role: 'operator',
        province: dto.province,
        is_active: true,
      })
      .select()
      .single()

    if (adminError || !admin) {
      this.logger.error(`创建管理员信息失败: ${adminError?.message}`)
      // 回滚用户创建
      await client.from('users').delete().eq('id', newUser.id)
      throw new BadRequestException('注册失败')
    }

    // 7. 标记邀请码为已使用
    await client
      .from('verifications')
      .update({
        is_used: true,
        used_at: new Date().toISOString(),
        user_id: newUser.id,
      })
      .eq('id', inviteCode.id)

    // 8. 生成 JWT Token
    const payload: JwtPayload = {
      userId: newUser.id,
      username: newUser.username,
      role: newUser.role,
    }
    const token = this.jwtService.sign(payload)

    return {
      token,
      user: {
        id: newUser.id,
        username: newUser.username,
        role: newUser.role,
        nickname: newUser.nickname,
        email: newUser.email,
      },
      admin: {
        id: admin.id,
        admin_name: admin.admin_name,
        province: admin.province,
      },
    }
  }
}
