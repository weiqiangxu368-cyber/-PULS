import { Controller, Post, Get, Put, Body, UseGuards, Req, HttpCode, HttpStatus } from '@nestjs/common'
import { AuthService } from './auth.service'
import { wxLoginDto, updateUserDto, accountLoginDto, studentRegisterDto, enterpriseRegisterDto, educationAdminRegisterDto } from './dto/auth.dto'
import { JwtAuthGuard } from './guards/jwt-auth.guard'

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  /**
   * 微信登录
   * POST /api/auth/wx-login
   */
  @Post('wx-login')
  @HttpCode(HttpStatus.OK)
  async wxLogin(@Body() body: unknown) {
    const result = wxLoginDto.safeParse(body)
    if (!result.success) {
      return {
        code: 400,
        message: '参数验证失败',
        data: result.error.issues,
      }
    }

    const data = await this.authService.wxLogin(result.data)
    
    return {
      code: 200,
      message: '登录成功',
      data,
    }
  }

  /**
   * 账号密码登录
   * POST /api/auth/login
   */
  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Body() body: unknown) {
    const result = accountLoginDto.safeParse(body)
    if (!result.success) {
      return {
        code: 400,
        message: '参数验证失败',
        data: result.error.issues,
      }
    }

    const data = await this.authService.accountLogin(result.data)
    
    return {
      code: 200,
      message: '登录成功',
      data,
    }
  }

  /**
   * 获取当前用户信息
   * GET /api/auth/me
   */
  @Get('me')
  @UseGuards(JwtAuthGuard)
  async getCurrentUser(@Req() req: any) {
    const user = await this.authService.getCurrentUser(req.user.userId)
    
    return {
      code: 200,
      message: '获取成功',
      data: {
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
   * 更新用户信息
   * PUT /api/auth/profile
   */
  @Put('profile')
  @UseGuards(JwtAuthGuard)
  async updateProfile(@Req() req: any, @Body() body: unknown) {
    const result = updateUserDto.safeParse(body)
    if (!result.success) {
      return {
        code: 400,
        message: '参数验证失败',
        data: result.error.issues,
      }
    }

    const user = await this.authService.updateUser(req.user.userId, result.data)
    
    return {
      code: 200,
      message: '更新成功',
      data: {
        id: user.id,
        nickname: user.nickname,
        avatar: user.avatar,
        phone: user.phone,
      },
    }
  }

  /**
   * 验证 Token
   * POST /api/auth/verify
   */
  @Post('verify')
  @HttpCode(HttpStatus.OK)
  async verifyToken(@Body() body: { token: string }) {
    try {
      const payload = await this.authService.validateToken(body.token)

      return {
        code: 200,
        message: 'Token 有效',
        data: {
          valid: true,
          userId: payload.userId,
          role: payload.role,
        },
      }
    } catch (error) {
      return {
        code: 401,
        message: 'Token 无效或已过期',
        data: { valid: false },
      }
    }
  }

  /**
   * 学生注册
   * POST /api/auth/register/student
   */
  @Post('register/student')
  @HttpCode(HttpStatus.OK)
  async studentRegister(@Body() body: unknown) {
    const result = studentRegisterDto.safeParse(body)
    if (!result.success) {
      return {
        code: 400,
        message: '参数验证失败',
        data: result.error.issues,
      }
    }

    const data = await this.authService.studentRegister(result.data)

    return {
      code: 200,
      message: '注册成功',
      data,
    }
  }

  /**
   * 企业注册
   * POST /api/auth/register/enterprise
   */
  @Post('register/enterprise')
  @HttpCode(HttpStatus.OK)
  async enterpriseRegister(@Body() body: unknown) {
    const result = enterpriseRegisterDto.safeParse(body)
    if (!result.success) {
      return {
        code: 400,
        message: '参数验证失败',
        data: result.error.issues,
      }
    }

    const data = await this.authService.enterpriseRegister(result.data)

    return {
      code: 200,
      message: '注册成功，请等待管理员审核',
      data,
    }
  }

  /**
   * 招就处注册
   * POST /api/auth/register/education
   */
  @Post('register/education')
  @HttpCode(HttpStatus.OK)
  async educationAdminRegister(@Body() body: unknown) {
    const result = educationAdminRegisterDto.safeParse(body)
    if (!result.success) {
      return {
        code: 400,
        message: '参数验证失败',
        data: result.error.issues,
      }
    }

    const data = await this.authService.educationAdminRegister(result.data)

    return {
      code: 200,
      message: '注册成功',
      data,
    }
  }
}
