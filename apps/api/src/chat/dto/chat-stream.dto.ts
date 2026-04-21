import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsUUID, MinLength } from 'class-validator';

export class ChatStreamDto {
  @ApiProperty({ format: 'uuid', description: 'ID phiên hội thoại (FE tự sinh, lưu sessionStorage).' })
  @IsUUID()
  session_id!: string;

  @ApiProperty({ minLength: 1, description: 'Nội dung tin nhắn người dùng.' })
  @IsString()
  @MinLength(1)
  message!: string;
}
