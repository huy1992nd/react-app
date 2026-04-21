import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import type { SignOptions } from 'jsonwebtoken';
import * as bcrypt from 'bcrypt';
import { User } from '../entities/user.entity';
import { UsersService } from '../users/users.service';
import { LoginDto } from './dto/login.dto';
import type { JwtPayload } from './interfaces/jwt-payload.interface';
import type { RefreshTokenPayload } from './interfaces/refresh-token-payload.interface';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly config: ConfigService,
  ) {}

  async validateUser(email: string, password: string): Promise<User | null> {
    const user = await this.usersService.findByEmailWithRoles(email);
    if (!user) {
      return null;
    }
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) {
      return null;
    }
    return user;
  }

  private buildPayload(user: User): JwtPayload {
    const roles = user.roles?.map((r) => r.name) ?? [];
    const permissions = [
      ...new Set(
        (user.roles ?? []).flatMap((r) =>
          (r.permissions ?? []).map((p) => p.key),
        ),
      ),
    ];
    return {
      sub: user.id,
      email: user.email,
      roles,
      permissions,
      typ: 'access',
    };
  }

  private accessSecret(): string {
    return this.config.get<string>('JWT_SECRET', 'dev-secret-change-in-prod');
  }

  private refreshSecret(): string {
    return (
      this.config.get<string>('JWT_REFRESH_SECRET') ??
      `${this.accessSecret()}-refresh`
    );
  }

  private signAccessToken(payload: JwtPayload): string {
    const expiresIn = (this.config.get<string>('JWT_ACCESS_EXPIRES_IN') ??
      this.config.get<string>('JWT_EXPIRES_IN') ??
      '15m') as SignOptions['expiresIn'];
    return this.jwtService.sign(payload, {
      secret: this.accessSecret(),
      expiresIn,
    });
  }

  private signRefreshToken(userId: string): string {
    const expiresIn = this.config.get<string>(
      'JWT_REFRESH_EXPIRES_IN',
      '7d',
    ) as SignOptions['expiresIn'];
    return this.jwtService.sign(
      { sub: userId, typ: 'refresh' } satisfies RefreshTokenPayload,
      {
        secret: this.refreshSecret(),
        expiresIn,
      },
    );
  }

  private userSummary(payload: JwtPayload, userId: string) {
    return {
      id: userId,
      email: payload.email,
      roles: payload.roles,
      permissions: payload.permissions,
    };
  }

  async login(dto: LoginDto) {
    const user = await this.validateUser(dto.email, dto.password);
    if (!user) {
      throw new UnauthorizedException('Email hoặc mật khẩu không đúng');
    }
    const payload = this.buildPayload(user);
    return {
      access_token: this.signAccessToken(payload),
      refresh_token: this.signRefreshToken(user.id),
      user: this.userSummary(payload, user.id),
    };
  }

  async refresh(refreshToken: string) {
    let decoded: RefreshTokenPayload;
    try {
      decoded = await this.jwtService.verifyAsync<RefreshTokenPayload>(
        refreshToken,
        { secret: this.refreshSecret() },
      );
    } catch {
      throw new UnauthorizedException(
        'Refresh token không hợp lệ hoặc đã hết hạn',
      );
    }
    if (decoded.typ !== 'refresh') {
      throw new UnauthorizedException('Không phải refresh token');
    }
    const user = await this.usersService.findById(decoded.sub);
    if (!user) {
      throw new UnauthorizedException();
    }
    const payload = this.buildPayload(user);
    return {
      access_token: this.signAccessToken(payload),
      refresh_token: this.signRefreshToken(user.id),
      user: this.userSummary(payload, user.id),
    };
  }
}
