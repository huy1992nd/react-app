import { ApiProperty } from '@nestjs/swagger';

/** User trả về kèm access + refresh token */
export class AuthUserResponseDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ example: 'admin@example.com' })
  email: string;

  @ApiProperty({ type: [String], example: ['admin'] })
  roles: string[];

  @ApiProperty({
    type: [String],
    example: ['dashboard:read', 'users:read', 'users:write'],
  })
  permissions: string[];
}

/** Cùng schema cho POST /auth/login và POST /auth/refresh */
export class LoginResponseDto {
  @ApiProperty({
    description:
      'JWT access — gửi header `Authorization: Bearer <access_token>` cho các route được bảo vệ',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
  })
  access_token: string;

  @ApiProperty({
    description:
      'JWT refresh — chỉ gửi trong body `{ "refresh_token": "..." }` tới POST /auth/refresh; **không** dùng làm Bearer',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
  })
  refresh_token: string;

  @ApiProperty({
    type: AuthUserResponseDto,
    description: 'Thông tin user (roles/permissions lấy từ DB lúc cấp token)',
  })
  user: AuthUserResponseDto;
}
