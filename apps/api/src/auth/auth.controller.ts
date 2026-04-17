import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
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
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { RolesGuard } from './guards/roles.guard';
import type { JwtUser } from './interfaces/jwt-user.interface';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @ApiOperation({ summary: 'Đăng nhập, nhận JWT' })
  @ApiOkResponse({ type: LoginResponseDto })
  @ApiUnauthorizedResponse({ description: 'Sai email hoặc mật khẩu' })
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Thông tin user từ JWT (reload roles từ DB)' })
  @ApiOkResponse({ type: JwtUserResponseDto })
  @ApiUnauthorizedResponse()
  me(@CurrentUser() user: JwtUser) {
    return user;
  }

  /** Ví dụ RBAC: chỉ role admin */
  @Get('admin-only')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Ví dụ RBAC — chỉ role admin' })
  @ApiOkResponse({
    schema: {
      example: {
        ok: true,
        message: 'Bạn có role admin',
        user: {},
      },
    },
  })
  @ApiUnauthorizedResponse()
  adminPing(@CurrentUser() user: JwtUser) {
    return { ok: true, message: 'Bạn có role admin', user };
  }
}
