import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // 🔐 Enable global validation
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // extra fields remove chestadi
      forbidNonWhitelisted: true, // unknown fields unte error
      transform: true, // DTO types correct ga transform
    }),
  );

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
