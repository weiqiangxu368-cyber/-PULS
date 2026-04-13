import { Injectable, UnauthorizedException } from '@nestjs/common'
import { PassportStrategy } from '@nestjs/passport'
import { ExtractJwt, Strategy } from 'passport-jwt'
import { ConfigService } from '@nestjs/config'
import { AuthService } from '../auth.service'
import { JwtPayload } from '../dto/auth.dto'

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private readonly configService: ConfigService,
    private readonly authService: AuthService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('JWT_SECRET') || 'your-super-secret-key-change-in-production',
    })
  }

  async validate(payload: JwtPayload) {
    // 验证用户是否存在
    try {
      const user = await this.authService.getCurrentUser(payload.userId)
      return {
        userId: user.id,
        openid: user.openid,
        role: user.role,
      }
    } catch (error) {
      throw new UnauthorizedException('用户不存在或已被禁用')
    }
  }
}
