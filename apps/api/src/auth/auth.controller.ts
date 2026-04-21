import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiBody,
  ApiForbiddenResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { CurrentUser } from './decorators/current-user.decorator';
import { Roles } from './decorators/roles.decorator';
import { JwtUserResponseDto } from './dto/jwt-user-response.dto';
import { LoginDto } from './dto/login.dto';
import { LoginResponseDto } from './dto/login-response.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { RolesGuard } from './guards/roles.guard';
import type { JwtUser } from './interfaces/jwt-user.interface';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @ApiOperation({
    summary: 'Đăng nhập',
    description:
      'Xác thực email/mật khẩu. Trả về **access_token** (Bearer), **refresh_token** (chỉ dùng cho POST /auth/refresh) và thông tin **user**.',
  })
  @ApiBody({ type: LoginDto })
  @ApiOkResponse({
    type: LoginResponseDto,
    description: 'Đăng nhập thành công',
  })
  @ApiBadRequestResponse({
    description: 'Validation (email không hợp lệ, mật khẩu < 8 ký tự, …)',
    schema: {
      example: {
        statusCode: 400,
        message: ['email must be an email'],
        error: 'Bad Request',
      },
    },
  })
  @ApiUnauthorizedResponse({
    description: '401 — Sai email hoặc mật khẩu',
    schema: {
      example: {
        statusCode: 401,
        message: 'Email hoặc mật khẩu không đúng',
        error: 'Unauthorized',
      },
    },
  })
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  @Post('refresh')
  @ApiOperation({
    summary: 'Làm mới token',
    description:
      'Gửi **refresh_token** nhận từ login hoặc lần refresh trước. Trả về cặp access + refresh mới và **user** (roles/permissions cập nhật từ DB).',
  })
  @ApiBody({ type: RefreshTokenDto })
  @ApiOkResponse({
    type: LoginResponseDto,
    description: 'Cấp token mới thành công',
  })
  @ApiBadRequestResponse({
    description: 'Thiếu hoặc sai định dạng body (refresh_token bắt buộc)',
    schema: {
      example: {
        statusCode: 400,
        message: ['refresh_token should not be empty'],
        error: 'Bad Request',
      },
    },
  })
  @ApiUnauthorizedResponse({
    description:
      '401 — Refresh token không hợp lệ, hết hạn, hoặc không phải refresh token',
    schema: {
      example: {
        statusCode: 401,
        message: 'Refresh token không hợp lệ hoặc đã hết hạn',
        error: 'Unauthorized',
      },
    },
  })
  refresh(@Body() dto: RefreshTokenDto) {
    return this.authService.refresh(dto.refresh_token);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({
    summary: 'Thông tin user hiện tại',
    description:
      'Đọc user từ **access_token**, reload **roles** và **permissions** từ database (không tin tưởng hoàn toàn claims trong JWT).',
  })
  @ApiOkResponse({
    type: JwtUserResponseDto,
    description: 'Payload giống JwtUser (userId, email, roles, permissions)',
  })
  @ApiUnauthorizedResponse({
    description: '401 — Thiếu Bearer, access token hết hạn, hoặc dùng nhầm refresh token',
    schema: {
      example: {
        statusCode: 401,
        message: 'Unauthorized',
        error: 'Unauthorized',
      },
    },
  })
  me(@CurrentUser() user: JwtUser) {
    return user;
  }

  /** Ví dụ RBAC: chỉ role admin */
  @Get('admin-only')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({
    summary: 'Ví dụ RBAC — chỉ admin',
    description:
      'Route mẫu: cần JWT hợp lệ và role `admin`. Trả về 403 nếu đã đăng nhập nhưng không đủ role.',
  })
  @ApiOkResponse({
    description: 'User có role admin',
    schema: {
      example: {
        ok: true,
        message: 'Bạn có role admin',
        user: {
          userId: 'uuid',
          email: 'admin@example.com',
          roles: ['admin'],
          permissions: ['users:read'],
        },
      },
    },
  })
  @ApiUnauthorizedResponse({
    description: '401 — Chưa đăng nhập hoặc token không hợp lệ',
  })
  @ApiForbiddenResponse({
    description: '403 — Đã đăng nhập nhưng không có role admin',
    schema: {
      example: {
        statusCode: 403,
        message: 'Forbidden resource',
        error: 'Forbidden',
      },
    },
  })
  adminPing(@CurrentUser() user: JwtUser) {
    return { ok: true, message: 'Bạn có role admin', user };
  }
}
