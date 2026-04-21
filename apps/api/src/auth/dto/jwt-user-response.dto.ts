import { ApiProperty } from '@nestjs/swagger';

/** Payload GET /auth/me (khớp JwtUser) */
export class JwtUserResponseDto {
  @ApiProperty({
    format: 'uuid',
    description: 'ID user (UUID)',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  userId: string;

  @ApiProperty({ example: 'admin@example.com' })
  email: string;

  @ApiProperty({
    type: [String],
    example: ['admin'],
    description: 'Danh sách tên role',
  })
  roles: string[];

  @ApiProperty({
    type: [String],
    example: ['dashboard:read', 'users:read'],
    description: 'Quyền hợp nhất từ mọi role',
  })
  permissions: string[];
}
