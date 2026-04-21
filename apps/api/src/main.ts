import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  app.enableCors({
    origin: process.env.CORS_ORIGIN ?? 'http://localhost:5173',
  });

  const swaggerPath = process.env.SWAGGER_PATH ?? 'api';
  const config = new DocumentBuilder()
    .setTitle('API')
    .setDescription(
      [
        'REST API — xác thực JWT, refresh token và RBAC.',
        '',
        '**Luồng token**',
        '1. `POST /auth/login` — trả về `access_token`, `refresh_token` và `user`.',
        '2. Gọi API được bảo vệ: header `Authorization: Bearer <access_token>`.',
        '3. Khi `access_token` hết hạn (401): `POST /auth/refresh` với body `{ "refresh_token": "..." }` để nhận cặp token mới.',
        '4. `refresh_token` chỉ dùng cho `/auth/refresh`, không dùng làm Bearer.',
        '',
        '**RBAC** — JWT chứa `roles` và `permissions`; `GET /auth/me` đọc lại từ DB.',
      ].join('\n'),
    )
    .setVersion('1.0')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        name: 'Authorization',
        description:
          'Chỉ **access_token** (JWT ngắn hạn) từ `POST /auth/login` hoặc `POST /auth/refresh`. Dán nguyên chuỗi JWT, không cần tiền tố `Bearer` trong ô nhập (Swagger tự thêm).',
        in: 'header',
      },
      'JWT-auth',
    )
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup(swaggerPath, app, document, {
    swaggerOptions: {
      persistAuthorization: true,
    },
  });

  const port = process.env.PORT ?? 3000;
  await app.listen(port);
  console.log(`API http://localhost:${port}`);
  console.log(`Swagger http://localhost:${port}/${swaggerPath}`);
}
void bootstrap();
