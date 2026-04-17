import { ApiProperty } from '@nestjs/swagger';

/** Payload trả về GET /auth/me (khớp JwtUser) */
export class JwtUserResponseDto {
  @ApiProperty({ format: 'uuid' })
  userId: string;

  @ApiProperty()
  email: string;

  @ApiProperty({ type: [String] })
  roles: string[];

  @ApiProperty({ type: [String] })
  permissions: string[];
}
